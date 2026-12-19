# MCP Configuration — ConsentIQ

## 1. Configured MCP Servers (`.agents/mcp_config.json`)

| Server Key | Command | Args | Status |
|---|---|---|---|
| `gsd` | `npx` | `-y`, `-p`, `@opengsd/gsd-core`, `gsd-mcp-server` | `CONFIGURED` (in `.agents/mcp_config.json`; runtime execution `NOT VERIFIED` in this session) |

### Raw Configuration Reference (`.agents/mcp_config.json`)
```json
{
  "mcpServers": {
    "gsd": {
      "command": "npx",
      "args": [
        "-y",
        "-p",
        "@opengsd/gsd-core",
        "gsd-mcp-server"
      ]
    }
  }
}
```

---

## 2. Notes

- No other MCP servers (database, browser, GitHub, etc.) are configured in `.agents/mcp_config.json`.
- `.agents/settings.json` includes a `BeforeTool` matcher referencing `mcp__lean-ctx__*` alongside `Bash`, `Edit`, `Write`, and `MultiEdit` for `gsd-workflow-guard.js`, though `lean-ctx` is not declared in `.agents/mcp_config.json`.
