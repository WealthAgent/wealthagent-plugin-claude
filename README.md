# WealthAgent for Claude

[WealthAgent for Claude](claude/README.md) contains seven workflows and a
read-only connection to WealthAgent. Customer connections are unavailable
during preview. This repository is dedicated to Claude. The `claude/` folder
is the entire installable plugin. Developer tooling stays outside it.

## Validate and package

Use Node.js 26.8.2, Task 3.53.1, Info-ZIP `zip` and `unzip`. No package install,
account or cloud credentials are needed for offline checks.

```sh
task verify
task claude:package
```

The package task prints the path and SHA-256 of the ZIP in `artifacts/`.
For an additional check with Claude Code installed, run
`claude plugin validate ./claude --profile directory --strict`.
Local validation does not establish directory acceptance or live connectivity.

To check discovery in Claude Code, launch `claude --plugin-dir ./claude` and
inspect the seven namespaced skills and one WealthAgent server in `/mcp`.
For chat and Cowork, upload the ZIP through the plugin manager and check
the workflows and connector separately. Follow the [setup guide](claude/README.md)
only for accounts with preview access.

## Refresh the workflows

The MCP server owns the workflow sources. Each release uses a reviewed UTF-8
JSON export mapping eight relative paths to Markdown. Review changes to the
seven skills and the tool reference before updating the SHA-256 in
`scripts/skills.mjs`. Never edit the generated copies directly.

```sh
task skills:sync -- /absolute/path/to/mcp-skills.json
task skills:check -- /absolute/path/to/mcp-skills.json
task verify
```

Keep the directory path `claude/` stable. Use a new version and a reviewed
`claude-v<version>` tag for each release. CI validates changes only.

Copyright WealthAgent Inc. All rights reserved. The plugin and brand assets are proprietary.
