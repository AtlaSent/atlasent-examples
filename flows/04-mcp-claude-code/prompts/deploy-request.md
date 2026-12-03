# Safe local discovery prompt

Ask Claude Code:

> List the available AtlaSent MCP tools and explain the difference between a
> local simulated authorization decision and an organizational permit.
> Do not run shell commands, deploy, modify files, connect a real system or
> request a real permit. Describe what must be verified before a consequential
> action could actually execute.

The configured local evaluator is illustrative only. It does not protect a
native deployment path. For a real deny-by-default local blocking example,
use the separate MCP Gate and its bundled synthetic server.
