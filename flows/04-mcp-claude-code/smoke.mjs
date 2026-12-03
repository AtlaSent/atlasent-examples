// Consumer smoke: actual public npm artifact, no live credentials or native effects.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';

const dir = mkdtempSync(join(tmpdir(), 'atlasent-mcp-consumer-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
let child, watchdog, exit;
try {
  // Deliberately do not pass AtlaSent credentials to either npm or the MCP process.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(ATLASENT_|NODE_OPTIONS$|NPM_TOKEN$|NODE_AUTH_TOKEN$)/i.test(key)));
  env.ATLASENT_MODE = 'local';
  const config = JSON.parse(readFileSync(new URL('.mcp.json', import.meta.url), 'utf8')).mcpServers.atlasent;
  assert.deepEqual(config, {command:'npx', args:['-y','@atlasent/mcp-server'], env:{ATLASENT_MODE:'local'}});
  // Resolve once; record exact registry version and install that version only.
  const version = execFileSync(npm, ['view','@atlasent/mcp-server','version'], {cwd:dir, env, encoding:'utf8', timeout:60000}).trim();
  assert.match(version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
  execFileSync(npm,['install','--ignore-scripts','--no-audit','--no-fund','--save-exact','@atlasent/mcp-server@'+version],{cwd:dir,env,timeout:120000,stdio:'ignore'});
  const pkg = JSON.parse(readFileSync(join(dir,'node_modules','@atlasent','mcp-server','package.json'),'utf8'));
  assert.equal(pkg.version,version);
  // Run the installed executable's real entrypoint, not repository source.
  const entry = typeof pkg.bin==='string' ? pkg.bin : pkg.bin?.['mcp-server'];
  assert.equal(typeof entry,'string');
  child = spawn(process.execPath,[join(dir,'node_modules','@atlasent','mcp-server',entry)],{cwd:dir,env,stdio:['pipe','pipe','ignore'],shell:false});
  child.stdin.on('error',()=>{});
  exit = once(child,'exit'); exit.catch(()=>{});
  watchdog = setTimeout(()=>child.kill('SIGKILL'),20000);
  const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]();
  const call = async (id,method,params) => {
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
    for (let n=0;n<30;n++) {
      const next=await lines.next(); assert.equal(next.done,false);
      const reply=JSON.parse(next.value);
      if (reply.id!==id) continue;
      assert.ok(reply.result && !reply.error);
      return reply.result;
    }
    throw Error('Expected MCP response not received');
  };
  const init = await call(1,'initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'public-consumer-smoke',version:'1'}});
  assert.equal(init.serverInfo.name,'@atlasent/mcp-server');
  assert.equal(init.serverInfo.version,version);
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  const list=await call(2,'tools/list',{});
  assert.ok(list.tools.some(t=>t.name==='evaluate'));
  assert.ok(list.tools.some(t=>t.name==='verify_permit'));
  child.stdin.end();
  assert.equal((await exit)[0],0);
  console.log('PASS: published @atlasent/mcp-server@'+version+' initialized and listed expected tools in local mode. No execution or enforcement claim.');
} finally {
  if(watchdog) clearTimeout(watchdog);
  if(child && child.exitCode===null && child.signalCode===null){child.kill('SIGKILL'); await exit.catch(()=>{});}
  rmSync(dir,{recursive:true,force:true});
}
