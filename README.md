# Website Production Skills

An original suite of **27 Agent Skills** for delivering websites end to end: discovery and scoping -> requirements -> architecture -> planning -> UX/UI/content -> frontend -> database/backend/auth/security/privacy -> QA/QC/automation -> release -> DevOps/observability/analytics -> handover and maintenance. Repository content is written in English.

- **Version**: v1.12.0 (2026-12-21)
- **License**: MIT (see [`LICENSE`](LICENSE))
- **Coverage**: 27 skills in 7 groups, 35 reference checklists/templates, and 4 zero-dependency scanners (48 support files)
- **Multi-agent support**: 24 built-in installer profiles, aliases, project/global scopes, `--dest` fallback for any other client, plus `--dry-run`, `--verify`, and verified atomic replacement
- **Token profile**: median ~1,006 tokens per `SKILL.md` (max ~1,196), ~48-token median and ~59-token maximum description, ~1,299 always-on description tokens per step if all 26 skills are installed (est.)
- **Trigger hygiene**: every description starts with `Use when ...` and includes a concise `Skip` boundary; every skill ends its workflow with documented `Output`, `Handoff`, and `Stop` conditions
- **Agent-ready operating model**: optional task packet, agent operating rules, repository memory, agent-change review, and subagent execution loop cover delegation, single-writer ownership, tool and secret safety, untrusted content/prompt injection, evidence, human approval gates, and long-running work
- **Language**: repository content (skills, references, scripts, documentation) is written in English; the suite does not set or restrict the language an agent uses when replying to users
- **Static checks**: PASS 27/27, 0 errors, 0 warnings; CLI tests PASS 13/13; tool tests PASS 9/9; eval checker tests PASS 13/13; English-language repository check PASS

> Static checks validate structure, token budget, links, scripts, and safety patterns. They do not replace real-model evaluation. The 27-scenario A/B plan and 52 trigger cases are in [`eval/suite-eval-plan.md`](eval/suite-eval-plan.md); real-model runs have not been executed yet.

## Contents

- [Quick start](#quick-start)
- [Skill groups](#skill-groups)
- [Agent-ready operating model](#agent-ready-operating-model)
- [Installation](#installation)
- [Verification](#verification)
- [Evaluation](#evaluation)
- [Repository layout](#repository-layout)
- [Design blueprint](#design-blueprint)
- [License](#license)

## Quick start

```powershell
# 1. See the agent profiles and skills
node scripts/install-suite.mjs --list-agents
node scripts/install-suite.mjs --list

# 2. Install the planning phase into your project (portable shared path)
node scripts/install-suite.mjs --agent universal `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec

# 3. Check this repository (CLI, scanner, eval checker, and static audit)
npm test
```

More profiles, scopes, verification, and safe replacement options: [Installation](#installation).

## Skill groups

- **Planning and architecture (5)**: `web-orchestrator`, `web-discovery-scoping`, `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning`
- **UX, UI, and content (3)**: `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing`
- **Frontend and web quality (4)**: `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`
- **Backend, data, security, and privacy (5)**: `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`, `web-privacy-compliance`
- **QA, QC, automation, and release (4)**: `web-qa-strategy`, `web-qc-testing`, `web-test-automation`, `web-release-gates`
- **DevOps, operations, and handover (4)**: `web-devops-deployment`, `web-observability-incident`, `web-analytics`, `web-maintenance-handover`
- **Cross-cutting (1)**: `web-context-efficiency`

Full catalog with token estimates, triggers, and support files: [`skills/README.md`](skills/README.md).

## Agent-ready operating model

The domain workflows stay separate from agent operating discipline:

- [`skills/web-orchestrator/references/task-packet.md`](skills/web-orchestrator/references/task-packet.md) defines a compact task packet for delegated or multi-step work: goal and non-goals, source-of-truth context, writable scope and single-writer ownership, deliverables with acceptance checks and evidence, tool/secret limits, stop conditions, and a return format.
- [`skills/web-orchestrator/references/agent-operating-rules.md`](skills/web-orchestrator/references/agent-operating-rules.md) covers delegation and parallel work, tool and command safety, untrusted content and prompt injection, evidence and verification, human approval gates, escalation, and anti-patterns.
- [`skills/web-orchestrator/references/repo-memory.md`](skills/web-orchestrator/references/repo-memory.md) defines durable progress, decision, and handoff records for long-running work, including what to store, privacy and trust rules, resume steps, and closeout.
- [`skills/web-orchestrator/references/change-review.md`](skills/web-orchestrator/references/change-review.md) sets review depth by risk and checks scope, contracts, security, data safety, tests, UI evidence, and verdicts before accepting agent-written changes.
- [`skills/web-orchestrator/references/execution-loop.md`](skills/web-orchestrator/references/execution-loop.md) defines how to execute a plan with subagents: one fresh worker per task, per-task spec and quality review, integration ownership, rulings instead of stalls, isolation, and failure handling.
- All five references are linked from `web-orchestrator` and `web-context-efficiency`, load only when needed, add no always-on description tokens, and are checked for required sections by `scripts/validate-suite.mjs`. The agent-operating cases and the local result checker are described in [`eval/suite-eval-plan.md`](eval/suite-eval-plan.md).

## Installation

Each skill follows the standard Agent Skills `SKILL.md` layout: the folder name is the skill ID, frontmatter contains `name` and `description`, and detailed checklists/templates live in `references/`. Install only the phases you need to keep always-on token overhead low.

```powershell
# List skills with body and description token estimates
node scripts/install-suite.mjs --list

# List all built-in agent profiles and aliases
node scripts/install-suite.mjs --list-agents

# Preview an install into the shared .agents/skills directory (recommended, portable)
node scripts/install-suite.mjs --agent universal --dry-run

# Install the planning phase into the current project's shared skills directory
node scripts/install-suite.mjs --agent universal `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec,web-solution-architecture,web-delivery-planning

# Install for a specific client (examples: opencode, claude, codex, kiro, cursor, copilot, gemini, cline, roo, kilo)
node scripts/install-suite.mjs --agent codex --scope project --ids=web-orchestrator,web-seo

# Install for the current user instead of the current project
node scripts/install-suite.mjs --agent claude --scope global --ids=web-orchestrator

# Install a custom or unlisted client's skills folder
node scripts/install-suite.mjs --dest C:\path\to\project\.my-client\skills --ids=web-orchestrator

# Check installed copies against the suite without changing files
node scripts/install-suite.mjs --agent codex --verify

# Replace existing skill folders (each replacement is staged, verified, and rolled back on failure)
node scripts/install-suite.mjs --agent universal --ids=web-orchestrator --force
```

- **Shared path first:** `.agents/skills/` (project) and `~/.agents/skills/` (global) are read by many Agent Skills clients. Use `--agent universal` for portability, or a client profile when you need its dedicated folder.
- **Dedicated profiles:** `--agent <profile>` resolves the documented project path from the current directory, or the global path under the user home with `--scope global`. Aliases such as `claude-code`, `github-copilot`, `gemini-cli`, and `vscode` are accepted.
- **Any other client:** `--dest <skills-dir>` works with any directory-based client, including those without a built-in profile.
- **Safety:** existing skill folders are skipped unless `--force` is given. Dry runs write nothing, and `--verify` only reads files.
- **All 27 skills installed:** adds about 1,299 description tokens per agent step, so selective `--ids` or per-phase installs are recommended.

Full profile table, per-client paths, quirks, aliases, and official sources: [`docs/agent-compatibility.md`](docs/agent-compatibility.md).

> During testing, install selected skills into a separate test project with `--ids`; do not point the agent's `skills` directory directly at this repository's `skills/` folder.

## Verification

```powershell
# Full local test command: CLI tests, scanner fixture tests, and static audit
npm test

# Or run each layer directly
node scripts/test-suite-cli.mjs
node scripts/test-suite-tools.mjs
node scripts/test-suite-eval.mjs
node scripts/validate-suite.mjs

# Description budget and overlap report
npm run analyze:descriptions
```

Outputs:

- `eval/suite-audit.json`: per-skill metrics and audit status
- `eval/suite-cli-test.json`: installer CLI test results
- `eval/suite-tools-test.json`: scanner fixture test results
- `eval/suite-eval-test.json`: eval checker test results

CI runs `npm test` on Node 20 and 22 across Ubuntu, Windows, and macOS in [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Evaluation

- 27-scenario routing and A/B evaluation procedure: [`eval/suite-eval-plan.md`](eval/suite-eval-plan.md)
- Scenario definitions: [`eval/suite-test-cases.csv`](eval/suite-test-cases.csv)
- 54 trigger cases (27 positive + 27 negative/near-miss): [`eval/trigger-test-cases.csv`](eval/trigger-test-cases.csv)
- 12 agent-operating cases (delegation, untrusted content, approval, verification, memory, review, and safety): [`eval/agent-operating-cases.csv`](eval/agent-operating-cases.csv)
- Result sheet templates: [`eval/results-template.csv`](eval/results-template.csv), [`eval/trigger-results-template.csv`](eval/trigger-results-template.csv), [`eval/agent-operating-results-template.csv`](eval/agent-operating-results-template.csv)
- Version history: [`eval/suite-changelog.md`](eval/suite-changelog.md)

Copy a result template to a local `eval/results-suite-<YYYYMMDD>.csv`, `eval/trigger-results-<YYYYMMDD>.csv`, or `eval/agent-operating-results-<YYYYMMDD>.csv` file for each evaluation round. Local result files are gitignored. Check a filled sheet against the release criteria before recording it:

```powershell
node scripts/check-eval-results.mjs --triggers eval/trigger-results-20261221.csv `
  --scenarios eval/results-suite-20261221.csv --operating eval/agent-operating-results-20261221.csv --out eval/eval-check.json
```

## Repository layout

```text
website-production-skills/
|-- .github/workflows/ci.yml       # Node 20/22 test matrix on Ubuntu, Windows, macOS
|-- .gitattributes                 # consistent LF line endings
|-- .gitignore
|-- LICENSE                        # MIT
|-- README.md
|-- package.json                   # zero-dependency scripts and version
|-- docs/
|   |-- agent-compatibility.md     # 24 profiles, paths, quirks, fallback, official sources
|   |-- suite-blueprint.md         # workflow, gates, roles, design principles, coverage, testing
|   `-- roadmap.md                 # known gaps, priorities, and upgrade rules
|-- eval/
|   |-- agent-operating-cases.csv  # 12 agent-operating cases (A1-A12)
|   |-- agent-operating-results-template.csv # operating result sheet template
|   |-- results-template.csv       # A/B result sheet template
|   |-- suite-audit.json           # static audit output
|   |-- suite-changelog.md         # version history
|   |-- suite-cli-test.json        # installer CLI test output
|   |-- suite-eval-plan.md         # L1-L4 evaluation plan
|   |-- suite-eval-test.json       # eval checker test output
|   |-- suite-test-cases.csv       # 27 routing + A/B scenarios
|   |-- suite-tools-test.json      # HTML scanner test output
|   |-- trigger-results-template.csv # trigger evaluation result template
|   `-- trigger-test-cases.csv     # 54 positive and negative trigger cases
|-- scripts/
|   |-- check-eval-results.mjs     # validate and score local real-model result sheets
|   |-- install-suite.mjs          # multi-agent list/install/verify CLI
|   |-- test-suite-cli.mjs         # installer CLI tests
|   |-- test-suite-eval.mjs        # eval checker tests
|   |-- test-suite-tools.mjs       # fixture tests for the 2 HTML scanners
|   `-- validate-suite.mjs         # static suite audit
`-- skills/`
    |-- README.md                  # full skill catalog
    |-- web-orchestrator/
    |   |-- SKILL.md
    |   `-- references/
    |       |-- phase-gates.md
    |       |-- task-packet.md      # agent task packet template and evidence rules
    |       |-- agent-operating-rules.md # delegation, tool safety, approvals, escalation
    |       |-- repo-memory.md      # progress, decision, and handoff records
    |       `-- change-review.md    # review depth and evidence for agent-written changes
    `-- web-<id>/
        |-- SKILL.md               # trigger, workflow, rules, example, verification, anti-patterns, output/handoff/stop
        |-- references/*.md        # checklists/templates loaded on demand
        `-- scripts/*.mjs          # HTML scanners in web-accessibility and web-seo
```

## Design blueprint

See [`docs/suite-blueprint.md`](docs/suite-blueprint.md) for the G0-G6 lifecycle map, role-to-skill mapping, design principles, coverage by project size, testing loop, and release criteria.

## License

Released under the **MIT License**. See [`LICENSE`](LICENSE).
