# AI Agent Toolkit

Reusable skills for Codex and Claude Code, with Claude Code's tmux workflows, SDK orchestrator, and mods.

## Use the shared skills

Open this checkout in Codex or Claude Code. Codex discovers the shared skill folders in `.agents/skills/` directly. Claude Code discovers those same folders through relative links in `.claude/skills/`. The root `.skills` link supports existing installations that use the old path. `AGENTS.md` provides shared project guidance, which `CLAUDE.md` imports.

In Codex, type `$workato-api-builder` to select a skill. In Claude Code, type `/workato-api-builder`. Each skill documents any tools, credentials, or local services it requires. Other Agent Skills-compatible clients can use the source folders in `.agents/skills/` through their own installation or discovery mechanism.

When adding a skill, put its source in `.agents/skills/<name>/` and create the Claude Code link from the repository root.

```bash
ln -s "../../.agents/skills/<name>" ".claude/skills/<name>"
```

## Claude Code integrations

```bash
# Clone and set up
git clone https://github.com/rajsingh-canva/claude-code.git ~/Work/claude-code
cd ~/Work/claude-code
./setup.sh   # adds to PATH, sets env vars, installs Python deps

# Native agent teams (each agent gets its own tmux pane)
claude --teammate-mode tmux

# Shell templates
cca launch code-review "Review the latest commit" ~/Work/project
cca launch research "How does the auth module work?" ~/Work/project

# SDK orchestrator
cd ~/Work/claude-code/orchestrator
uv run main.py "Analyze security of auth module" ~/Work/project --workers 3
```

## What's Inside

```
claude-code/
├── bin/                    # cca CLI tools
│   ├── cca                 # Main entry point (launch, dash, kill, list, spawn)
│   ├── cca-spawn           # Spawn a headless Claude agent in a tmux pane
│   ├── cca-dash            # Monitoring dashboard (status table + live logs)
│   └── cca-kill            # Clean teardown of agent sessions
├── lib/                    # Shared bash helpers
│   ├── tmux-helpers.sh     # Session/pane manipulation
│   ├── stream-parser.sh    # jq filters for stream-json output
│   └── agent-registry.sh   # Track running agents with status table
├── templates/              # Workflow templates
│   ├── code-review.sh      # 2-pane: code reviewer + security reviewer
│   ├── research.sh         # 3-pane: researcher + analyst + synthesizer
│   └── custom.sh           # Generic N-pane (one per prompt)
├── orchestrator/           # Python SDK multi-agent orchestrator
│   └── main.py             # Lead agent + parallel workers + synthesis
├── prompts/                # System prompts for agent roles
│   └── orchestrator.md     # Teaches the lead agent how to delegate
├── .agents/skills/         # Shared skill sources
│   ├── notebooklm/         # Google NotebookLM via CLI
│   ├── research-notes/     # Research via NotebookLM
│   ├── obsidian-cli/       # Obsidian vault CLI operations
│   ├── obsidian-diagrams/  # Mermaid/Pele diagrams in Obsidian notes
│   ├── obsidian-zettelkasten/ # Zettelkasten note-taking method
│   ├── daily-note/         # Obsidian daily notes + Jira/Slack
│   ├── mdm-profile-builder/ # Apple MDM configuration profiles
│   ├── workato-api-builder/ # Workato schemas + FUNC recipe functions
│   ├── responsive-screen-checks/ # Screen size checks for websites
│   └── windows-vm-builder/ # Windows 11 golden images with Packer
├── mods/                   # Claude Code mods (local marketplace "raj-mods")
│   ├── agent-progress/     # Subagent progress bars above the prompt
│   ├── eco-meter/          # Water and trees for session and month spend
│   ├── cache-warm/         # Prompt cache warm/cold countdown
│   └── agent-pane/         # Agents pane: progress, transcripts, messages
├── setup.sh                # One-command setup for new machines
└── .gitignore
```

## CLI Reference

| Command | Description |
|---------|-------------|
| `cca launch <template> [args]` | Launch a workflow template (`code-review`, `research`, `custom`) |
| `cca dash [session]` | Open monitoring dashboard for an active session |
| `cca kill [session \| --all]` | Tear down agent sessions |
| `cca list` | List active agent sessions |
| `cca spawn --session <s> --pane <p> --name <n> --prompt <prompt>` | Spawn a single headless agent in a tmux pane |

### cca-spawn options

| Flag | Description |
|------|-------------|
| `--session` | Target tmux session name |
| `--pane` | Target pane (e.g., `0.1`) |
| `--name` | Agent name (used in logs) |
| `--prompt` | Task prompt for the agent |
| `--project` | Project directory to give the agent access to |
| `--tools` | Restrict allowed tools (e.g., `"Read Grep Glob"`) |
| `--model` | Model override (`sonnet`, `opus`, `haiku`) |
| `--budget` | Max spend in USD (`--max-budget-usd`) |
| `--max-turns` | Limit agentic turns |

## SDK Orchestrator

A Python-based multi-agent orchestrator using the Claude Code SDK. Runs a 3-phase workflow:

1. **Plan** — Lead agent (opus) breaks the task into parallel subtasks
2. **Execute** — Worker agents (sonnet) run subtasks concurrently
3. **Synthesize** — Lead agent combines worker outputs into a final report

```bash
cd ~/Work/claude-code/orchestrator
uv run main.py "task description" /path/to/project [--workers N] [--model MODEL]
```

## Skills

| Skill | Description |
|-------|-------------|
| **notebooklm** | Query, create, and manage Google NotebookLM notebooks and sources via CLI |
| **research-notes** | Research and summarize URLs, YouTube videos, and PDFs into structured notes using NotebookLM |
| **obsidian-cli** | Obsidian vault via the official CLI — search, links, tags, properties, templates, bases, snippets, render checks — plus when to edit files directly and a safe `vault_note.py` helper |
| **obsidian-diagrams** | Create, style, fix and verify Mermaid diagrams in Obsidian notes for today's mermaid.js and the upcoming Pele renderer: all 33 types, theming, looks, live render/layout checks and image export |
| **obsidian-zettelkasten** | Zettelkasten note-taking in Obsidian — one idea per note, link-based organization, the vault's 13 templates and numbered folders |
| **daily-note** | Generate and manage Obsidian daily notes with Jira (incl. ticket transitions) and Slack integration |
| **mdm-profile-builder** | Build Apple MDM configuration profiles (`.mobileconfig`) — payload types, profile anatomy reference |
| **workato-api-builder** | Turn an API JSON response into a Workato `object_definition` schema and scaffold reusable FUNC recipe functions; extract single-item samples from multi-item responses |
| **responsive-screen-checks** | Test a website at the phone, tablet, foldable and laptop sizes people in Australia use, and add a pull request check that fails on layout problems |
| **windows-vm-builder** | Build Windows 11 golden images on macOS using Packer + Parallels Desktop |

## Mods

Claude Code mods live in [`mods/`](mods/), which is also a local plugin marketplace. See [mods/README.md](mods/README.md) to develop and install them.

| Mod | Description |
|-----|-------------|
| **agent-progress** | Estimated progress bars for running subagents in the band above the prompt |
| **eco-meter** | Water and trees for this session's and the month's spend, pinned under the prompt |
| **cache-warm** | Whether the main conversation's prompt cache is still warm, with a countdown, pinned under the prompt |
| **agent-pane** | A pane beside the transcript listing your agents with their progress; open one to read its transcript or message it |

## Setup on a New Machine

### Prerequisites

```bash
brew install tmux jq
brew install uv   # or: curl -LsSf https://astral.sh/uv/install.sh | sh
# Claude Code CLI must be installed: https://docs.anthropic.com/en/docs/claude-code
```

### Install

```bash
git clone https://github.com/rajsingh-canva/claude-code.git ~/Work/claude-code
cd ~/Work/claude-code
./setup.sh
source ~/.zshrc
```

`setup.sh` handles:
- Adding `bin/` to your PATH
- Setting `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`
- Installing Python dependencies for the orchestrator
- Cloning and installing `notebooklm-py` (with Playwright/Chromium)
- Creating runtime directories

**One-time after setup** — authenticate NotebookLM:
```bash
source ~/work/notebooklm-py/.venv/bin/activate && notebooklm auth
```

### Verify

```bash
cca --help                    # CLI works
claude --teammate-mode tmux   # Native agent teams work
```
