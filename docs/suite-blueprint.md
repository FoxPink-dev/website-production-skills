# Blueprint: Website Production Skills Suite

Version: **v1.12.0** - released 2026-12-21. This document describes the end-to-end website workflow, the corresponding skills, the design principles behind the suite, the coverage added by the suite, multi-agent portability, the agent-ready operating model (task packets, operating rules, repository memory, and change review), copyright rules, and the testing/upgrade process.

## 1. Goals and design principles

1. **Full lifecycle**: from brief, architecture, design, code, and testing through launch, operations, and handover - not just FE/BE.
2. **Original work**: all 27 skills in `skills/` are written from scratch in English for this repository. No third-party skill text, code, checklists, or assets are bundled.
3. **Progressive disclosure**: each `SKILL.md` is concise (~800-1,196 tokens, median ~1,006); detailed checklists/templates and agent operating guidance live in `references/` and load only when needed. All 27 bodies total ~27.4k tokens if every skill is loaded, but an agent normally loads only 1-3 skills per phase.
4. **Token hygiene**: short `description` fields (~32-59 tokens, median ~48), totaling ~1,299 tokens if all 27 skills are installed; installing by phase is recommended. Every skill has a clear `Use when ...` trigger and a concise `Skip` boundary.
5. **Evidence over slogans**: each skill has a numbered Workflow, Rules/Guardrails, Example, Output/Handoff/Stop contract, Verification checklist, and Anti-patterns; a gate passes only with an artifact + owner + evidence.
6. **Safe defaults**: never run destructive actions on production unasked, never copy secrets/PII, never promise legal compliance in place of counsel, and stop when approval/rollback is missing.
7. **Portable standard first**: `SKILL.md` stays Agent Skills-compatible, with no runtime dependencies, so one suite can be installed across many agent clients through documented paths.
8. **Agent-ready execution**: optional task packets, operating rules, repository memory, and change review make scope, ownership, tool limits, untrusted inputs, approvals, evidence, durable state, and acceptance criteria explicit for delegated or long-running work without adding always-on skill descriptions.

## 2. End-to-end workflow map

| Phase | Gate | Primary skills | Required artifacts |
|-------|------|----------------|--------------------|
| 0. Discovery & scoping | G0 | `web-discovery-scoping` | One-page brief: problem, KPIs, users, in/out scope, constraints, risks, assumptions, open questions, sign-off |
| 1. Requirements & architecture | G1 | `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning` | Requirement IDs + acceptance criteria + measurable NFRs; ADR; estimate ranges + milestones + risk register + change control |
| 2. UX / UI / content | G2 | `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing` (+ privacy/SEO/auth inputs) | Sitemap, flows, page-state specs; tokens + component states; content model + microcopy + editorial approval |
| 3. Build | G3 | `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`; `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`, `web-privacy-compliance`; `web-analytics` | Green build + tests; schema/API/authz; threat model; consent/data inventory; event taxonomy; a11y/perf/SEO checks |
| 4. Verify | G4 | `web-qa-strategy` -> `web-qc-testing`, `web-test-automation`, `web-release-gates` | Risk matrix + test plan; test-result traceability; bug list + evidence; automation; QC sign-off; go/no-go |
| 5. Launch | G5 | `web-devops-deployment`, `web-observability-incident` | CI/CD + immutable artifact; migration/backup/rollback; production smoke; monitoring window; release sign-off |
| 6. Operate & hand over | G6 | `web-maintenance-handover`, `web-analytics`, `web-observability-incident` | Asset/account inventory; runbooks/deploy/rollback; backup-restore proof; SLA + maintenance calendar; KPI dashboard; training sign-off |
| Cross-cutting | - | `web-orchestrator`, `web-context-efficiency`, `web-ai-features` | Phase routing, decision log, concise handoffs, token control |

**Gates G0-G6** and their detailed criteria live in `skills/web-orchestrator/references/phase-gates.md`.

### Full path vs. Lite path

- **Full path**: new projects or large changes (auth, payments, personal data, migrations, shared infrastructure).
- **Lite path**: small, low-risk fixes -> task contract, minimal change, verify the affected journey, record rollback. Never skip security, accessibility, or verification.

## 3. Roles and matching skills

| Role | Primary skills |
|------|----------------|
| Product owner / BA / PM | `web-discovery-scoping`, `web-requirements-spec`, `web-delivery-planning`, `web-orchestrator` |
| Tech lead / architect | `web-solution-architecture`, `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security` |
| UX / UI / content | `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing` |
| Frontend engineer | `web-frontend-engineering`, `web-accessibility`, `web-performance`, `web-seo` |
| Backend engineer / DBA | `web-backend-api`, `web-database-design`, `web-auth-access` |
| Security / privacy / compliance | `web-application-security`, `web-auth-access`, `web-privacy-compliance` |
| DevOps / SRE | `web-devops-deployment`, `web-observability-incident`, `web-release-gates` |
| QA / QC | `web-qa-strategy`, `web-qc-testing`, `web-test-automation`, `web-release-gates` |
| Analytics / growth | `web-analytics`, `web-seo`, `web-privacy-compliance` |
| Support / operations | `web-maintenance-handover`, `web-observability-incident` |

Distinguishing **QA vs. QC**:
- **QA** (`web-qa-strategy`): plans processes, risks, environments, entry/exit criteria, and test levels/automation - preventing defects.
- **QC** (`web-qc-testing`): executes tests against the build, designs test cases, logs evidence-backed bugs, retests, and signs off - detecting defects.

## 4. Design principles applied

The suite is organized around the following operating principles:

| Principle | Implementation in the suite |
|-----------|-----------------------------|
| Clear phased workflows with verification before completion | `web-orchestrator` with gates G0-G6; `web-requirements-spec`; `web-release-gates`; `web-context-efficiency` |
| Explicit art direction and concrete UI review criteria (buried actions, unreadable tables, accessibility, complete component states) | `web-visual-design-system`; `web-information-architecture`; `web-frontend-engineering`; `design-review.md` checklist |
| Multi-phase audits with evidence, severity, retest, threat modeling, false-positive awareness, privacy, and negative testing | `web-application-security`; `web-auth-access`; `web-privacy-compliance` |
| Data integrity and backend reliability: money in minor units, idempotency, timeouts/backoff, N+1 prevention, locking/concurrency, keyset pagination, query-driven indexes | `web-database-design`; `web-backend-api`; `web-auth-access` |
| Concise output that preserves important details, measuring tokens instead of guessing, avoiding too many always-on skills | `web-context-efficiency`; short `description` fields with `Use when`/`Skip` boundaries, concise bodies, Output/Handoff/Stop contracts, and on-demand references across the suite |
| Standard frontmatter, progressive disclosure, bundled scripts/references, and multiple roles in one suite | `skills/<id>/SKILL.md + references + scripts` layout; `phase-gates.md`; task packet and agent operating rules references |
| Multi-agent portability and safe installs | Agent Skills-compatible layout; 24 verified installer profiles plus `--dest` fallback; `--dry-run`, `--verify`, and staged atomic `--force` replacement |
| Agent operating discipline for delegated and tool-using work | `task-packet.md` (goal, scope, single writer, acceptance evidence, stop conditions); `agent-operating-rules.md` (delegation, tool/secret safety, untrusted content, approval gates, escalation, evidence); `repo-memory.md` (progress, decision, and handoff records); `change-review.md` (risk-based review of agent-written changes); `execution-loop.md` (subagent dispatch, per-task review, integration) |
| Objective quality checks and isolated test fixtures | `scripts/validate-suite.mjs`; `scripts/test-suite-cli.mjs`; `scripts/test-suite-tools.mjs`; `scripts/test-suite-eval.mjs`; `scripts/check-eval-results.mjs`; 27-scenario test cases; 54 trigger cases; 12 agent-operating cases |

## 5. Coverage added by this suite

- **Whole-project orchestration and gates**: `web-orchestrator` + `phase-gates.md` connect isolated skills into a phased delivery flow.
- **Delivery planning / estimation / change control**: `web-delivery-planning`.
- **Architecture & ADRs**: `web-solution-architecture` (many collections jump straight from brief to code).
- **Clear QA vs. QC split**: `web-qa-strategy` vs. `web-qc-testing`; plus test automation and release gates.
- **In-depth database design**: money types, constraints, indexes, safe migrations, backup/restore, retention.
- **Auth & multi-tenancy**: authorization matrix, object-level checks, sessions/OAuth/MFA, negative tests.
- **Practical privacy & consent**: data inventory, cookie consent enforced before tags run, DSARs, retention, processors.
- **Controlled analytics**: KPI tree, event taxonomy, consent-aware tagging, server/client deduplication, event QA.
- **DevOps & release**: CI/CD immutable artifacts, migrations, feature flags, rollback, production smoke, monitoring windows.
- **Observability & incidents**: logs/metrics/traces without PII, SLOs/alerts, mitigate-first response, runbooks, blameless postmortems.
- **Handover & maintenance**: account/domain/cert ownership, backup-restore drills, SLAs, dependency-update cadence, client training.
- **Token efficiency during delivery**: `web-context-efficiency` + progressive-disclosure design.
- **Multi-agent installation**: Agent Skills layout with a universal `.agents/skills` target, 24 verified agent profiles and aliases, global/project scopes, custom `--dest` fallback, and safe staged replacement.
- **Trigger disambiguation and completion contracts**: `Use when ... Skip ...` descriptions, Output/Handoff/Stop sections in every skill, and 54 positive/negative trigger test cases.
- **AI features on websites**: `web-ai-features` + `ai-feature-checklist.md` cover product fit, context and prompt design, prompt-injection defenses, output constraints, evals, cost and latency, privacy, observability, and release evidence.
- **Localization and commerce depth**: `i18n-localization.md` (content and frontend) and `payments-checklist.md` (backend, auth, security, privacy) extend existing skills without new always-on descriptions.
- **Agent-ready operating model**: `web-orchestrator/references/` contains `task-packet.md` (task contracts and evidence), `agent-operating-rules.md` (delegation, tool safety, untrusted content, approvals, escalation), `repo-memory.md` (durable progress, decision, and handoff records), `change-review.md` (review depth and evidence for agent-written changes), and `execution-loop.md` (subagent execution, per-task review, rulings, isolation); linked from `web-orchestrator` and `web-context-efficiency` with no new skill or always-on description cost.

## 6. Adoption by project size

| Size | Recommended skills | Notes |
|------|--------------------|-------|
| Landing page / small marketing site | `web-orchestrator`, `web-discovery-scoping`, `web-requirements-spec`, `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing`, `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`, `web-release-gates` | Visual skills can be trimmed if a design system already exists; keep basic QC/release |
| Medium web app / portal | All of the Plan + Design + FE + DB/API/Auth/Security/Privacy + QA/QC/Automation/Release + DevOps/Handover groups | Install by phase as needed; no need to enable everything at once |
| Large / regulated system | All 27 skills | Add legal counsel and dedicated penetration testing outside the skill scope |

Always-on cost if all 27 skills are installed: **~1,299 description tokens per step**. Install by phase or use a group of 8-12 skills for real projects.

## 7. Testing and upgrade process

1. **Static audit**: `node scripts/validate-suite.mjs` -> passes with 0 errors; checks id/name, `Use when` trigger, `Skip` boundary, token budget, required sections (including Output/Handoff/Stop), relative links, risk patterns, script syntax, duplication, 27-skill coverage, required agent-ready references and sections, trigger cases, agent-operating cases, and English-language repository content. `npm run analyze:descriptions` separately reports the description token budget, per-skill lengths, missing trigger boundaries, and overlapping descriptions.
2. **Tool tests**: `node scripts/test-suite-tools.mjs` -> 9 bad/good fixtures for the 4 helper scripts (accessibility, SEO, trackers, performance budget).
3. **Installer CLI tests**: `node scripts/test-suite-cli.mjs` -> 13 functional tests covering profiles, aliases, project/global resolution, dry-run, install, skip, atomic force replace, custom `--dest`, verify, and error paths.
4. **Eval result checker tests**: `node scripts/test-suite-eval.mjs` -> 13 functional tests covering sheet validation, filters, gate criteria, and exit codes for `scripts/check-eval-results.mjs`.
5. **Scenario evaluation**: use the 27 test cases in `eval/suite-test-cases.csv`; score routing, workflow, artifacts, verification, safety, and conciseness; detailed procedure in `eval/suite-eval-plan.md`.
6. **Trigger evaluation**: use the 54 cases in `eval/trigger-test-cases.csv` (27 positive and 27 negative/near-miss) and record real-model runs in `eval/trigger-results-<YYYYMMDD>.csv` copied from the template.
7. **Agent-operating evaluation**: use the 12 cases in `eval/agent-operating-cases.csv`, record runs in `eval/agent-operating-results-<YYYYMMDD>.csv`, and validate each filled sheet with `node scripts/check-eval-results.mjs`.
8. **A/B with a real model**: baseline without skills vs. correctly installed skills (same repo, prompt, model, and tool permissions), 2-3 runs per scenario; record in `eval/results-suite-<YYYYMMDD>.csv`.
9. **Improvement loop**: trigger bug -> edit `description`; missing step -> edit Workflow/Verification; unclear completion -> edit Output/Handoff/Stop; unclear ownership, delegation, tool, or approval boundary -> edit `task-packet.md` or `agent-operating-rules.md`; lost state -> edit `repo-memory.md`; missed review risk -> edit `change-review.md`; missing detail -> add a reference; too many tokens -> shorten or split into a reference. After each change, rerun the audit and relevant tests, and update the changelog/version.
10. **Suite release criteria**: audit PASS; tool, CLI, and eval checker tests PASS; >= 24/27 scenarios pass with the suite; agent-operating cases A1-A5 pass with no more than one other failure; no safety/verification regressions; median description tokens <= 60; total always-on description tokens <= 1,300 for all 26 skills (currently ~1,299).

## 8. Multi-agent compatibility and agent-ready execution

- `SKILL.md` follows the open Agent Skills layout; there are no agent-specific forks of the content.
- Built-in profiles target official documented paths for 24 agents: universal/shared, OpenCode, Claude Code, Codex, Kiro, Cursor, GitHub Copilot/VS Code, Gemini CLI, Qwen Code, Cline, Roo Code, Kilo Code, Factory Droid, Devin/Windsurf, Junie, Augment Code, Letta Code, Command Code, Amp, Goose, OpenHands, Mistral Vibe, Warp, and OpenClaw.
- Clients without a built-in profile use `--dest <skills-dir>`; the verified profile table, official sources, and client quirks are in `docs/agent-compatibility.md`.
- Installer writes are safe by design: `--dry-run` writes nothing, `--verify` only reads, existing folders are skipped without `--force`, and `--force` stages, verifies, swaps, re-verifies, and restores the backup on failure.
- Cross-platform tests run on Node 20/22 across Ubuntu, Windows, and macOS via `.github/workflows/ci.yml`.
- Agent-ready operating guidance lives in `skills/web-orchestrator/references/`:
  - `task-packet.md`: a short template and rules for goals/non-goals, context, scope, single-writer ownership, deliverables and evidence, tool/data limits, stop conditions, and return format.
  - `agent-operating-rules.md`: delegation and parallel work, tool and command safety, untrusted content and prompt injection, evidence and verification, human approval gates, escalation, and anti-patterns.
  - `repo-memory.md`: what durable state to keep, progress/decision/handoff record formats, privacy and trust rules, resume steps, and closeout.
  - `change-review.md`: review packet, depth by risk, diff and correctness checks, evidence checks, and approve/request-changes/block verdicts.
  - `execution-loop.md`: dispatch model, per-task loop, final review, rulings instead of stalls, isolation and ownership, and failure handling.
- All five references are progressive-disclosure files linked from `web-orchestrator` and `web-context-efficiency`; no new skill was added, descriptions are unchanged, and `scripts/validate-suite.mjs` fails if any reference or its required sections are missing.
- Agent-operating behavior is measured by 12 cases in `eval/agent-operating-cases.csv` (A1-A5 required) and local result sheets are scored by `scripts/check-eval-results.mjs`.

## 9. Copyright and license

- All content in `skills/`, `scripts/`, `docs/`, and `eval/` is **original work** created for this repository, written in English, and released under the **MIT License** (see `LICENSE`).
- This repository does not bundle third-party skill files, code, or assets. Public standards referenced in the guidance (WCAG, OWASP, Core Web Vitals) remain the property of their respective standards bodies.
