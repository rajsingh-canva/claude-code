# AI Agent Toolkit

- Keep the source for each skill, including its scripts, references, and assets, together in `.skills/<name>/`. Use relative links from each client's discovery directory so there is one copy to edit. For Codex use `.agents/skills/`. For Claude Code use `.claude/skills/`.
- Keep shared skills and project instructions usable across clients. Document any required CLI, connector, platform, or permission in the skill. Keep client-specific hooks, mods, and configuration in their own files.
- `bin/`, `lib/`, `templates/`, `orchestrator/`, and `mods/` contain the existing Claude Code integrations. See their README instructions before using them. `config/work-CLAUDE.md` is an optional Claude Code configuration for an entire work directory.
- Make changes on a feature branch in a worktree. For a pull request, use short What, Why, and Tested sections. Use `uv` for Python dependencies and commands. Use `bash -n` for changed shell scripts.
