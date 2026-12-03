# 04 · MCP + Claude Code

Explore AtlaSent authorization tools with no account or key. The supplied
`.mcp.json` explicitly selects local mode. It is a heuristic demonstration,
not a blocking proxy, a production permit issuer, or an organizational control.

## Try it

Install Node 22+ and Claude Code. From this directory run:

```sh
claude
```

Review the MCP server configuration and approve it only if you trust the
package. The first npm installation requires registry access. Ask Claude to
list the AtlaSent tools and use the [safe test prompt](prompts/deploy-request.md).
Do not connect a real deployment tool or execute a command for this demo.

To reproduce the published-package smoke check outside an MCP host, run
`node smoke.mjs` with Node 22+ and npm access. It resolves and installs the
current published version in a temporary directory, then initializes the actual
MCP server and lists its tools in explicit local mode. No hosted key or real
target is used. The smoke prints the tested package version; a source checkout
or a successful handshake alone does not establish enforcement.

## What to look at next

- For real local blocking on routed calls, see [MCP Gate](https://github.com/AtlaSent/atlasent-mcp-server/tree/main/packages/mcp-gate).
- For organizational authorization, see the [MCP integration guide](https://docs.atlasent.io/integrations/mcp-server).
  Configure a scoped test key and an explicitly approved endpoint; the server
  uses `ATLASENT_BASE_URL` in remote mode. Never reuse a production key in a demo.
  Use the current tool inventory (`tools/list`); the documented hosted
  evaluation and verification names are `evaluate` and `verify_permit`.
  Production deployment requires a verified workload identity and a configured
  execution boundary, not a human-supplied actor string.
- Enterprise adds the organizational authority and assurance layer: governed
  identities, policy, independent approvals, managed execution paths and evidence.
  A local demonstration is not acceptance of those controls.
