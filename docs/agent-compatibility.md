# Agent Compatibility and Installation Paths

Version: **v1.12.0** (2026-12-21)

The suite follows the open [Agent Skills](https://agentskills.io/specification) layout: one folder per skill, a `SKILL.md` with `name` and `description` frontmatter, references and helper scripts inside the skill folder, and no runtime dependencies. Because of that layout, the same 26 skills can be installed for many different coding agents.

`scripts/install-suite.mjs` includes **24 verified agent profiles** plus `--dest <skills-dir>` for every other client or custom setup. Profiles were checked against the official documentation linked below on 2026-12-21; vendor paths can change, so use the source link when upgrading a client.

## Quick start

```powershell
# Show every built-in profile and alias
node scripts/install-suite.mjs --list-agents

# Preview a project-scoped install without writing files (default scope: project)
node scripts/install-suite.mjs --agent opencode --dry-run

# Install selected skills into the current project
node scripts/install-suite.mjs --agent claude --ids=web-orchestrator,web-seo

# Install into the shared Agent Skills directory for any compatible client
node scripts/install-suite.mjs --agent universal

# Install for one agent in the user profile instead of the project
node scripts/install-suite.mjs --agent codex --scope global

# Install all 27 skills into a custom or unlisted client directory
node scripts/install-suite.mjs --dest C:\path\to\project\.my-client\skills

# Verify installed copies byte-for-byte without modifying them
node scripts/install-suite.mjs --agent codex --verify

# Replace existing skill folders with the source versions
node scripts/install-suite.mjs --agent codex --force
```

- `--agent <profile>` accepts the profile ID or any alias shown below (for example `claude-code` -> `claude`).
- `--scope project` (default) resolves the profile path from the current directory; `--scope global` resolves `~` from the user home directory.
- `--dest <dir>` is relative to the current directory unless absolute, accepts any skills directory, and cannot be combined with `--agent` or `--scope`.
- `--ids=a,b` limits install or verification to specific skill IDs. Without it, install uses all 27 skills and `--verify` checks every installed suite skill.
- `--dry-run` prints the plan and creates nothing. `--verify` reads files only. `--force` is required to replace an existing skill folder.
- Installations copy into a temporary folder next to the target, verify every file byte-for-byte, swap the folder into place, verify again, and remove the backup. If a swap fails, the previous folder is restored.
- Existing skill folders are skipped unless `--force` is given, so local edits are never overwritten accidentally.

## Built-in profiles

| Profile | Aliases | Project path | Global path |
|---------|---------|--------------|-------------|
| `universal` | `agents`, `agent-skills`, `agent-skills-standard` | `.agents/skills` | `~/.agents/skills` |
| `opencode` | - | `.opencode/skills` | `~/.config/opencode/skills` |
| `claude` | `claude-code` | `.claude/skills` | `~/.claude/skills` |
| `codex` | `openai-codex`, `chatgpt-codex` | `.agents/skills` | `~/.agents/skills` |
| `kiro` | `kiro-cli`, `kiro-ide` | `.kiro/skills` | `~/.kiro/skills` |
| `cursor` | `cursor-ide` | `.cursor/skills` | `~/.cursor/skills` |
| `copilot` | `github-copilot`, `vscode`, `copilot-vscode`, `vs-code` | `.github/skills` | `~/.copilot/skills` |
| `gemini` | `gemini-cli`, `google-gemini` | `.gemini/skills` | `~/.gemini/skills` |
| `qwen` | `qwen-code` | `.qwen/skills` | `~/.qwen/skills` |
| `cline` | - | `.cline/skills` | `~/.cline/skills` |
| `roo` | `roo-code`, `roocode` | `.roo/skills` | `~/.roo/skills` |
| `kilo` | `kilocode`, `kilo-code` | `.kilo/skills` | `~/.kilo/skills` |
| `factory` | `droid`, `factory-droid` | `.factory/skills` | `~/.factory/skills` |
| `devin` | `devin-local`, `windsurf` | `.devin/skills` | `~/.config/devin/skills` |
| `junie` | `jetbrains-junie` | `.junie/skills` | `~/.junie/skills` |
| `augment` | `auggie`, `augment-code`, `augment-cli` | `.augment/skills` | `~/.augment/skills` |
| `letta` | `letta-code` | `.agents/skills` | `~/.letta/skills` |
| `commandcode` | `command-code` | `.commandcode/skills` | `~/.commandcode/skills` |
| `amp` | `ampcode` | `.agents/skills` | `~/.config/agents/skills` |
| `goose` | `block-goose` | `.agents/skills` | `~/.agents/skills` |
| `openhands` | `open-hands` | `.agents/skills` | `~/.agents/skills` |
| `vibe` | `mistral-vibe`, `mistral` | `.vibe/skills` | `~/.vibe/skills` |
| `warp` | `warp-terminal` | `.agents/skills` | `~/.agents/skills` |
| `openclaw` | `open-claw` | `.agents/skills` | `~/.agents/skills` |

## Per-client notes and sources

### Universal Agent Skills directory

- **Project:** `.agents/skills`; **global:** `~/.agents/skills`.
- This is the preferred portable target when your client supports the shared Agent Skills convention, and it is the recommended profile when one repository is used with several clients.
- Source: [Agent Skills client implementation guide](https://agentskills.io/client-implementation/adding-skills-support).

### OpenCode

- **Profile:** `opencode`; project `.opencode/skills`, global `~/.config/opencode/skills`.
- OpenCode also reads `.claude/skills` and `.agents/skills` in the project and the matching user directories. Use `--agent universal` if you want one shared project folder for multiple tools.
- Source: [OpenCode skills](https://opencode.ai/docs/skills/).

### Claude Code

- **Profile:** `claude`; project `.claude/skills`, global `~/.claude/skills`.
- Source: [Claude Code skills](https://code.claude.com/docs/en/skills).

### Codex

- **Profile:** `codex`; project `.agents/skills`, global `~/.agents/skills`.
- Codex scans `.agents/skills` from the working directory up to the repository root, plus `$HOME/.agents/skills` and `/etc/codex/skills` on Unix-like systems. It does not use `.codex/skills`.
- Codex CLI 0.176.0 and later hides skill descriptions from the initial skill list by default; only names and locations are advertised. To restore descriptions, set `omit_skill_descriptions = false` under `[features]` in `~/.codex/config.toml` and restart Codex. Keeping skill names descriptive helps discovery either way, which is why this suite has explicit `Use when` and `Skip` boundaries in every description.
- Source: [Codex skills](https://developers.openai.com/codex/skills).

### Kiro

- **Profile:** `kiro`; project `.kiro/skills`, global `~/.kiro/skills`.
- Kiro CLI 3.7.1 and later also reads `.agents/skills` and `~/.agents/skills`. In Kiro custom agents, reference skills with `skill://` resource URIs, for example `skill://.kiro/skills/*/SKILL.md` or `skill://~/.kiro/skills/*/SKILL.md`. When importing from a repository URL, point at the skill subfolder rather than only the repository root.
- Source: [Kiro skills](https://kiro.dev/docs/skills/).

### Cursor

- **Profile:** `cursor`; project `.cursor/skills`, global `~/.cursor/skills`.
- Cursor documentation also lists `.agents/skills`, `.grok/skills`, and their user-level equivalents, plus compatibility paths such as `.claude/skills` and `.codex/skills`. The `~/.agents/skills` directory is the one shared across the documented Cursor surfaces, so `--agent universal` (add `--scope global` for the user directory) is useful when you switch between them.
- Source: [Cursor skills](https://cursor.com/docs/context/skills).

### GitHub Copilot and VS Code agent mode

- **Profile:** `copilot`; project `.github/skills`, global `~/.copilot/skills`.
- Copilot also reads project `.claude/skills` and `.agents/skills`, and personal `~/.agents/skills`. VS Code agent mode reads `.agents/skills`, `.github/skills`, and `.claude/skills` in the workspace.
- Sources: [Adding skills for Copilot](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills), [VS Code agent skills](https://code.visualstudio.com/docs/agent-customization/agent-skills).

### Gemini CLI

- **Profile:** `gemini`; project `.gemini/skills`, global `~/.gemini/skills`.
- Gemini CLI also discovers `.agents/skills` and `~/.agents/skills`; `.agents/skills` takes precedence when both exist.
- Source: [Gemini CLI skills](https://geminicli.com/docs/cli/skills/).

### Qwen Code

- **Profile:** `qwen`; project `.qwen/skills`, global `~/.qwen/skills`.
- Qwen Code also reads `.agents/skills`, `~/.agents/skills`, and `~/.claude/skills`.
- Source: [Qwen Code skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/).

### Cline

- **Profile:** `cline`; project `.cline/skills`, global `~/.cline/skills`.
- Cline also supports project `.clinerules/skills` and `.claude/skills`. `.cline/skills` is the recommended project path.
- Source: [Cline skills](https://docs.cline.bot/customization/skills).

### Roo Code

- **Profile:** `roo`; project `.roo/skills`, global `~/.roo/skills`.
- Roo Code also reads `.agents/skills` and `~/.agents/skills`. Mode-specific folders such as `.roo/skills-{modeSlug}` and `.agents/skills-{modeSlug}` are also documented for per-mode scope.
- Source: [Roo Code skills](https://docs.roocode.com/features/skills).

### Kilo Code

- **Profile:** `kilo`; project `.kilo/skills`, global `~/.kilo/skills`.
- Kilo Code also reads `.agents/skills`, `.claude/skills`, and `.github/skills` in the project, and `~/.agents/skills` and `~/.claude/skills` globally.
- Source: [Kilo Code skills](https://kilo.ai/docs/customize/skills).

### Factory Droid

- **Profile:** `factory`; project `.factory/skills`, global `~/.factory/skills`.
- Factory Droid also discovers `.agents/skills/**` in the project and `~/.agents/skills/**`.
- Source: [Factory skills](https://docs.factory.ai/harness/skills).

### Devin and Windsurf

- **Profile:** `devin`; project `.devin/skills`, global `~/.config/devin/skills`.
- Devin Desktop, Devin CLI, and Windsurf also inherit legacy `.windsurf/skills` and shared `.agents/skills` paths; `~/.agents/skills` is also read globally.
- Source: [Devin customizations](https://docs.devin.ai/desktop/devin-local/customizations).

### JetBrains Junie

- **Profile:** `junie`; project `.junie/skills`, global `~/.junie/skills`.
- Junie also reads `.agents/skills`, `~/.agents/skills`, `.cursor/skills`, `.claude/skills`, and `.codex/skills`. The `--skill-location` CLI option accepts custom locations.
- Source: [Junie Agent Skills](https://junie.jetbrains.com/docs/agent-skills.html).

### Augment Code

- **Profile:** `augment`; project `.augment/skills`, global `~/.augment/skills`.
- Augment Code also reads `.claude/skills` and `.agents/skills` in the project, and `~/.claude/skills` and `~/.agents/skills` for the user.
- Source: [Augment Code skills](https://docs.augmentcode.com/cli/skills).

### Letta Code

- **Profile:** `letta`; project `.agents/skills`, global `~/.letta/skills`.
- Letta Code also supports agent memory skills under `${MEMORY_DIR}/skills/`.
- Source: [Letta skills](https://docs.letta.com/configuration/skills).

### Command Code

- **Profile:** `commandcode`; project `.commandcode/skills`, global `~/.commandcode/skills`.
- Command Code checks `.commandcode/skills` before `.agents/skills` in the project, and `~/.commandcode/skills` before `~/.agents/skills` for the user.
- Source: [Command Code skills](https://commandcode.ai/docs/skills).

### Amp

- **Profile:** `amp`; project `.agents/skills`, global `~/.config/agents/skills`.
- Amp searches `.agents/skills` recursively in the project. Personal locations include `~/.config/agents/skills`, `~/.agents/skills`, and `~/.config/amp/skills`; it also reads `.claude/skills` and `~/.claude/skills`.
- Source: [Amp skills](https://ampcode.com/docs/customize/skills).

### Goose

- **Profile:** `goose`; project `.agents/skills`, global `~/.agents/skills`.
- Goose also supports legacy `.goose/skills`, `.claude/skills`, `~/.claude/skills`, and its configured data directories.
- Source: [Goose skills](https://goose-docs.ai/docs/guides/context-engineering/using-skills/).

### OpenHands

- **Profile:** `openhands`; project `.agents/skills`, global `~/.agents/skills`.
- Legacy `.openhands/skills` and `.openhands/microagents` paths are also supported.
- Source: [OpenHands skills](https://docs.openhands.dev/overview/skills).

### Mistral Vibe

- **Profile:** `vibe`; project `.vibe/skills`, global `~/.vibe/skills`.
- Vibe also reads `.agents/skills` and `~/.agents/skills`. Custom `skill_paths` can be declared in `config.toml`.
- Source: [Mistral Vibe skills](https://docs.mistral.ai/vibe/code/cli/skills).

### Warp

- **Profile:** `warp`; project `.agents/skills`, global `~/.agents/skills`.
- Warp recommends `.agents/skills` but also lists `.warp/skills` and compatibility directories such as `.claude/skills`, `.codex/skills`, `.cursor/skills`, `.gemini/skills`, `.github/skills`, `.opencode/skills`, and `.kiro/skills` in the project, plus `~/.warp/skills` globally.
- Source: [Warp skills](https://docs.warp.dev/agents/capabilities/skills/).

### OpenClaw

- **Profile:** `openclaw`; project `.agents/skills`, global `~/.agents/skills`.
- OpenClaw loads workspace `<workspace>/.agents/skills` and personal `~/.agents/skills`, while `~/.openclaw/skills` is managed by OpenClaw. When `OPENCLAW_STATE_DIR` changes, `~/.agents/skills` is not loaded; install with `--dest` into the state directory documented for that setup instead.
- Source: [OpenClaw skills](https://docs.openclaw.ai/tools/skills).

## Other clients and custom setups

Use `--dest <skills-dir>` for any client that reads a standard skills folder but has no built-in profile here. Examples of documented setups outside the 24 profiles:

- **nanobot:** `~/.nanobot/workspace/skills/`; no project-local discovery path is documented, so install with `--dest "$HOME/.nanobot/workspace/skills"` or the equivalent Windows path.
- **TRAE:** skills are imported through the UI (`Settings -> Rule & Skills -> Skills -> Create`); no local auto-discovery directory is documented, so stage files in a folder with `--dest` or import them directly through the UI.
- **ZeroClaw:** skills are loaded as bundles under `<install>/shared/skills/<bundle>/<name>/` and configured with `skill_bundles`; follow the ZeroClaw documentation for the bundle root before choosing `--dest`.

The [Agent Skills client directory](https://agentskills.io/clients) lists additional compatible clients, including Autohand Code CLI, Mux, Firebender, Databricks Genie Code, Agentman, Spring AI, Ona, VT Code, Qodo, Laravel Boost, Emdash, Snowflake Cortex Code, Workshop, Google AI Edge Gallery, fast-agent, bub, Tabnine, Vita, Superconductor, Deep Code, Pulumi Neo, Hermes Agent, Piebald, and pi. Discovery paths for those clients are not asserted here. Check each client's documentation and pass its documented skills directory or import folder to `--dest`.

## Choosing what to install

Every installed skill adds its `description` to the agent's skill list. With all 27 skills installed, the descriptions cost about **1,299 tokens per agent step** in the estimate used by this repository. Install only the phases you need:

```powershell
# Planning phase only
node scripts/install-suite.mjs --agent universal `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec,web-solution-architecture,web-delivery-planning

# Full suite into the shared project directory
node scripts/install-suite.mjs --agent universal
```

See [`skills/README.md`](../skills/README.md) for the catalog and the 7 skill groups, or [`eval/suite-eval-plan.md`](../eval/suite-eval-plan.md) for trigger and A/B evaluation.

> During testing, install selected skills into a separate test project; do not point an agent's skills directory directly at this repository's `skills/` folder.
