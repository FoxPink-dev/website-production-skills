# Website Production Skills Suite (v1.12.0)

An original set of **27 Agent Skills** covering the full website delivery lifecycle: discovery and scoping -> requirements -> architecture -> planning -> UX/UI/content -> frontend -> database/backend/auth/security/privacy -> QA/QC/automation -> release -> DevOps/observability/analytics -> handover and maintenance.

- **Language**: repository content (skills, references, scripts, documentation) is written in English; the suite does not set or restrict the language an agent uses when replying to users.
- **Size**: 27 `SKILL.md` files, 48 support files (44 references + 4 helper scripts), ~27.4k total tokens of skill content; **median ~1006 tokens/skill** (max ~1,196), **description median ~48 tokens** (max ~59), ~1,299 description tokens per step if all 26 skills are installed.
- **Trigger boundaries**: every `description` starts with `Use when ...` and includes a concise `Skip when ...` or `Skip for ...` boundary so near-miss tasks route elsewhere.
- **Completion contract**: every skill has an `## Output, Handoff, and Stop` section stating what it produces, where it hands off, and when to stop.
- **Agent-ready operating model**: optional `task-packet.md`, `agent-operating-rules.md`, `repo-memory.md`, and `change-review.md` references under `web-orchestrator` cover delegation, single-writer ownership, tool and secret safety, untrusted content/prompt injection, human approval gates, durable memory, change review, and escalation; linked from `web-orchestrator` and `web-context-efficiency` with no always-on description cost.
- **Original work**: independently authored and maintained in this repository.
- **Static checks**: `PASS` 27/27, 0 errors, 0 warnings; installer CLI tests 13/13; the 4 helper scripts pass 9/9 fixtures; eval checker tests 13/13; 54 trigger cases (27 positive + 27 negative) validate; 12 agent-operating cases (A1-A5 required) validate; required operating references and sections validate; English-language repository check passed.

## Installation

The suite uses the standard Agent Skills `SKILL.md` layout: each folder is an `id`, and frontmatter contains `name` + `description`. Install only the skills you need to save per-step token overhead. The installer supports 24 built-in agent profiles plus `--dest` for any other skills directory.

```powershell
# List skills and per-skill token cost
node scripts/install-suite.mjs --list

# List built-in agent profiles and aliases
node scripts/install-suite.mjs --list-agents

# Preview an install (shared portable .agents/skills path, current project)
node scripts/install-suite.mjs --agent universal --dry-run

# Install by phase into the shared project skills directory (recommended)
node scripts/install-suite.mjs --agent universal `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec,web-solution-architecture,web-delivery-planning

# Install for a specific client, for example Codex or Claude Code
node scripts/install-suite.mjs --agent codex --ids=web-orchestrator,web-seo
node scripts/install-suite.mjs --agent claude --scope global --ids=web-orchestrator

# Install into any custom directory for clients without a built-in profile
node scripts/install-suite.mjs --dest C:\path\to\project\.my-client\skills --ids=web-orchestrator

# Verify installed copies without writing files, or replace existing folders safely
node scripts/install-suite.mjs --agent codex --verify
node scripts/install-suite.mjs --agent codex --force
```

- Use `--agent universal` for the shared `.agents/skills` project path or `~/.agents/skills` with `--scope global`.
- Use dedicated profiles for agent-specific paths: `opencode`, `claude`, `codex`, `kiro`, `cursor`, `copilot`, `gemini`, `qwen`, `cline`, `roo`, `kilo`, `factory`, `devin`, `junie`, `augment`, `letta`, `commandcode`, `amp`, `goose`, `openhands`, `vibe`, `warp`, and `openclaw`.
- `--dest` works for every other client; `--dry-run` writes nothing, `--verify` only reads, and `--force` stages and verifies each replacement with rollback.
- All 27 skills installed add ~1,299 description tokens per agent step.

Full profile table, paths, aliases, per-client quirks, and official sources: [`../docs/agent-compatibility.md`](../docs/agent-compatibility.md).

> Never point the agent's skills config directly at this repository's `skills/` folder during tests. Always install into a separate test project with selective `--ids`.

## Catalog of 27 skills

Legend: **Ref** = reference file under `references/`, **Script** = executable script.

### 1. Planning & architecture (5)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-orchestrator` | Start or coordinate a website project, route skills by phase, enforce gates | ~1196 | Ref: phase-gates, task-packet, agent-operating-rules, repo-memory, change-review, execution-loop |
| `web-discovery-scoping` | Clarify the idea, stakeholders, goals, scope, constraints, risks, KPIs | ~803 | Ref: discovery-brief |
| `web-requirements-spec` | Turn the brief into user stories, acceptance criteria, NFRs, definition of ready | ~899 | Ref: acceptance-criteria |
| `web-solution-architecture` | Choose the stack, system boundaries, integrations, hosting, write ADRs | ~898 | Ref: adr-template |
| `web-delivery-planning` | Estimates, milestones, dependencies, critical path, scope-change control | ~923 | Ref: plan-template |

### 2. UX / UI / content (3)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-information-architecture` | Sitemap, URLs, navigation, user flows, page states, wireframe specs | ~988 | Ref: ux-spec, site-search, usability-testing |
| `web-visual-design-system` | Art direction, design tokens, component states, responsive rules, anti-AI-slop review | ~968 | Ref: design-review |
| `web-content-ux-writing` | CMS content model, microcopy, error/empty states, SEO/accessibility content, localization | ~926 | Ref: content-model, i18n-localization, cms-implementation |

### 3. Frontend & web quality (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-frontend-engineering` | Implement UI, components, routing, forms, data fetching, responsive behavior, builds | ~1146 | Ref: frontend-checklist, pwa-mobile |
| `web-accessibility` | Design, implement, or audit WCAG 2.2 AA | ~1031 | Ref: wcag-checklist; Script: `scan-html-a11y.mjs` |
| `web-seo` | Technical/on-page SEO, metadata, structured data, crawling, migrations | ~987 | Ref: seo-checklist, content-migration; Script: `scan-html-seo.mjs` |
| `web-performance` | Set budgets, diagnose LCP/INP/CLS/TTFB, optimize and re-measure | ~1093 | Ref: vitals-playbook; Script: check-budget.mjs |

### 4. Backend, data, security & privacy (5)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-database-design` | Data models, schemas, constraints, indexes, migrations, backups, retention | ~1007 | Ref: schema-review |
| `web-backend-api` | API contracts, validation, authz, idempotency, concurrency, jobs, caching, reliability | ~1094 | Ref: api-checklist, payments-checklist, email-messaging, realtime-queues |
| `web-auth-access` | Login, sessions, OAuth/OIDC, MFA, RBAC, multi-tenancy, audit logs | ~965 | Ref: authorization-matrix |
| `web-application-security` | Threat modeling, OWASP, secrets, headers, uploads, SSRF, findings and retesting | ~1128 | Ref: threat-checklist |
| `web-privacy-compliance` | Data inventory, consent/cookies, retention, DSAR, processors, privacy notices | ~1142 | Ref: data-inventory; Script: scan-trackers.mjs |

### 5. QA / QC / automation / release (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-qa-strategy` | QA planning, risk matrix, test levels, environments/data, entry/exit criteria | ~902 | Ref: test-plan-template |
| `web-qc-testing` | Design and execute functional/regression tests, bug reports, sign-off | ~948 | Ref: bug-report-template |
| `web-test-automation` | Unit/contract/E2E tests, fixtures, CI test stages, flaky-test control | ~1006 | Ref: automation-checklist, verification-loop |
| `web-release-gates` | Go/no-go decisions, production smoke tests, rollback triggers, monitoring windows | ~1075 | Ref: go-live-checklist |

### 6. DevOps, operations & handover (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-devops-deployment` | Environments, CI/CD, secrets, CDN/TLS, backup/restore, deployments | ~1027 | Ref: deployment-checklist, feature-flags |
| `web-observability-incident` | Logs/metrics/traces, SLOs/alerts, runbooks, incident response, postmortems | ~986 | Ref: incident-runbook |
| `web-analytics` | KPI trees, event taxonomy, consent-aware tags, UTM rules, dashboards | ~1008 | Ref: event-taxonomy, experimentation |
| `web-maintenance-handover` | Transfer assets/accounts, documentation, SLAs, maintenance calendar, client training | ~962 | Ref: handover-checklist |

### 7. Cross-cutting (2)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-context-efficiency` | Multi-file or long-session work: save tokens, avoid re-reading, prevent context drift | ~1064 | Ref: token-budget |
| `web-ai-features` | Add AI features (chat, semantic search, generation): context design, injection defense, evals, cost | ~1192 | Ref: ai-feature-checklist |

## Quick lifecycle flow

```text
Discovery (G0) -> Requirements + Architecture + Plan (G1)
-> IA + Visual + Content (G2)
-> FE/A11y/SEO/Perf + DB/API/Auth/Security/Privacy + Analytics (G3)
-> QA Strategy -> QC + Automation + Release Gates (G4)
-> DevOps + Observability + Go-live (G5)
-> Handover + Maintenance + Analytics review (G6)
```

See [`../docs/suite-blueprint.md`](../docs/suite-blueprint.md) for gates, artifacts, roles, and how to choose skills by project size.

## Testing & upgrades

```powershell
# Full local check: CLI tests, HTML scanner tests, static audit, language check
npm test

# Or run each layer directly
node scripts/test-suite-cli.mjs
node scripts/test-suite-tools.mjs
node scripts/test-suite-eval.mjs
node scripts/validate-suite.mjs
node scripts/analyze-descriptions.mjs

# Outputs: eval/suite-cli-test.json, eval/suite-tools-test.json, eval/suite-eval-test.json, eval/suite-audit.json
```

27-scenario A/B test cases, the real-model procedure, 12 agent-operating cases (A1-A12), the local result checker `scripts/check-eval-results.mjs`, and 54 trigger cases: [`../eval/suite-eval-plan.md`](../eval/suite-eval-plan.md), [`../eval/suite-test-cases.csv`](../eval/suite-test-cases.csv), [`../eval/agent-operating-cases.csv`](../eval/agent-operating-cases.csv), [`../eval/trigger-test-cases.csv`](../eval/trigger-test-cases.csv). Real-model L3/L4 runs are still pending.

## Anatomy of a skill

```text
skills/<skill-id>/
|-- SKILL.md                 # frontmatter + Workflow + Rules/Example + Output/Handoff/Stop + Verification + Anti-patterns
|-- references/*.md          # checklists/templates plus agent operating guidance, loaded on demand
`-- scripts/*.mjs            # executable helpers with zero dependencies
```

Each `description` starts with `Use when ...` and includes a concise `Skip` boundary; `name` matches the folder `id`; all repository content is written in English. No `TODO/TBD` placeholders and no dangerous command patterns. For delegated or multi-step work, start with the task packet and agent operating rules in `web-orchestrator/references/`.
