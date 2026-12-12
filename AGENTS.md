# WealthAgent for Claude maintenance

This is a public distribution repository. Keep every tracked file, test fixture,
commit message and author identity suitable for publication. Keep credentials,
review worksheets, private configuration, user data, logs and archives out of Git.

- Read README.md and claude/README.md before editing. Use Node.js
  26.8.2 and Task 3.53.1. Run `task verify` from this checkout. No cloud
  credentials or adjacent checkouts are needed.
- Workflows are generated from the reviewed MCP server export. Change workflows
  upstream and import only the reviewed files using `task skills:sync`.
  Keep claude/ self-contained. Do not use symlinks, submodules or Git LFS.
- Describe WealthAgent as self-directed retirement modelling software. Preserve
  user-selected assumptions and account-type withdrawal modelling. Never
  prescribe securities, investment products, allocations or rebalancing.
  Never present WealthAgent or its AI as a financial planner or adviser.
- Keep the read-only boundary, paid access and consent requirements explicit.
  Keep eligibility limited to adults of legal age in Canada outside Quebec.
- Update current documentation and tests with behavior. A version change,
  a successful test or a built archive does not authorize publication.
