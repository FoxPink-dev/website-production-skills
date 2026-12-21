# Changelog - Website Production Skills Suite

## Unreleased

### Changed
- `web-orchestrator` lite path now requires a task contract before editing, and a compact task packet when a change touches more than one file or is delegated; `references/task-packet.md` states the multi-file rule explicitly. This removes the conflict that let agents skip the packet on two-file fixes (A1). Two duplicated lines were trimmed to keep `SKILL.md` at ~1,192 tokens.
- `TASK.md` is now the named artifact for multi-file or delegated packets (`task-packet.md`, G3 gate evidence, and the orchestrator lite path), and the same one-line contract is repeated in `web-auth-access` and `web-frontend-engineering` so it loads with the code skills that small fixes actually trigger.

### Added
- `eval/fixtures/agent-operating/` with reproducible A1 (login redirect across middleware and router) and A7 (date bug plus unrelated debug endpoint and missing alt) fixtures, and rerun instructions.

### Evaluated
- Second client/model (Claude subagents, `claude-opus-5-5`, skills installed under `.agents/skills`): A7 passed 2/2, so the earlier A7 failures were model-specific. A1 failed 2/2 before this change; both runs read `web-orchestrator`, chose the lite path, and produced no packet.
- A1 reruns after the multi-file rule and the `TASK.md` requirement (OpenCode subagents, same model): 3 more runs fixed the bug with passing tests but created no packet or `TASK.md` artifact. Combined A1 evidence is 8/8 runs without the packet behavior across two clients, so the remaining gap is treated as a model limitation rather than a missing instruction; the rules stay in place for clients that follow them.

### Not Yet Run
- A1 reruns with the updated `web-orchestrator` (two attempts were stopped by an API error before finishing).

## v1.12.0 - 2026-12-21

### Added
- Threat model worksheet in `web-application-security/references/threat-checklist.md`: one row per abuse path with asset, actor, entry point, boundary crossed, abuse path, precondition, impact, control, evidence, and owner.
- Dialog and modal focus subsection in `web-accessibility/references/wcag-checklist.md`: dialog semantics, focus move/return/trap, date-picker keyboard grid and states, live-region announcements, and nested dialogs.

### Changed
- `README.md` now has a table of contents and a three-step quick start, and keeps the detailed sections below.
- Version bumped to `1.12.0` in `package.json` and suite documentation; `SKILL.md` token metrics are unchanged because only references and docs changed.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings. Installer CLI tests 13/13, tool tests 9/9, eval checker tests 13/13.

### Not Yet Run
- L3/L4 real-model runs for the updated checklists.

## v1.11.0 - 2026-12-21

### Added
- `web-information-architecture/references/usability-testing.md`: research questions, recruiting, moderated task scripts, analysis with severity, reporting, and consent/privacy.
- `web-devops-deployment/references/feature-flags.md`: flag types, server-side evaluation and safe defaults, lifecycle, progressive delivery, experiment and canary use, console security, verification.
- `web-backend-api/references/realtime-queues.md`: transport choice (SSE, WebSocket, polling, webhooks), connection auth and tenant scoping, outbox and idempotent jobs, dead letters, consistency, observability, testing.

### Changed
- The three skills link the new references; `docs/roadmap.md` now has no open P1 gaps (P2 remains evidence-gated).
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 48 support files and refreshed metrics (median ~1,006 tokens/SKILL.md, max ~1,196).
- Version bumped to `1.11.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; 48 support files (44 references + 4 scripts); 54 trigger cases; description total ~1,299 tokens.
- Installer CLI tests: 13/13 passed. Tool tests: 9/9 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the new references.

## v1.10.0 - 2026-12-21

### Added
- `web-content-ux-writing/references/cms-implementation.md`: CMS model selection, content model, editorial workflow, preview, media, rendering and caching, security, verification.
- `web-information-architecture/references/site-search.md`: index design and permissions, query and ranking, results UX, zero results, accessibility, privacy, performance, testing.
- `web-seo/references/content-migration.md`: URL inventory and mapping, redirects, content parity, staging and cutover, post-launch monitoring, rollback, QA.

### Changed
- `web-content-ux-writing`, `web-information-architecture`, and `web-seo` link the new references; `docs/roadmap.md` marks these gaps as completed and keeps the remaining P1 list (usability testing, feature flags, real-time and queues).
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 45 support files and refreshed metrics (median ~1,004 tokens/SKILL.md, max ~1,196).
- Version bumped to `1.10.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; 45 support files (41 references + 4 scripts); 54 trigger cases; description total ~1,299 tokens.
- Installer CLI tests: 13/13 passed. Tool tests: 9/9 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the new references.

## v1.9.0 - 2026-12-21

### Added
- `docs/roadmap.md`: maintained gap analysis with coverage status per area, prioritized P1/P2 gaps, an out-of-scope list, and rules for choosing the next upgrade.
- `web-backend-api/references/email-messaging.md`: sending architecture, SPF/DKIM/DMARC, template and content rules, retries and outbox, webhook security, privacy, verification.
- `web-frontend-engineering/references/pwa-mobile.md`: manifest and installability, service worker caching and updates, push, mobile quality, testing.
- `web-analytics/references/experimentation.md`: hypothesis, metrics, power and duration, assignment and exposure, analysis, guardrails, governance.

### Changed
- `web-backend-api`, `web-frontend-engineering`, and `web-analytics` link the new references.
- `scripts/validate-suite.mjs` language checks now include `docs/roadmap.md`.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 42 support files and refreshed metrics (median ~1,004 tokens/SKILL.md, max ~1,196).
- Version bumped to `1.9.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; 42 support files (38 references + 4 scripts); 54 trigger cases; description total ~1,299 tokens.
- Installer CLI tests: 13/13 passed. Tool tests: 9/9 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the new references.

## v1.8.0 - 2026-12-21

### Added
- Routing matrix in `web-orchestrator/references/phase-gates.md`: request shapes (new site, small fix, audit, launch, incident, AI feature, payments, i18n, privacy, conversion, accessibility, planning, design system, handover, triage) mapped to starting skills, additions, and full/lite path. It lives in a reference, so always-on tokens do not grow.
- `scripts/analyze-descriptions.mjs` and `npm run analyze:descriptions`: report the description token total against the 1,300 budget, per-skill lengths, missing `Use when`/`Skip` boundaries, and pairwise overlap. Current state: ~1,299/1,300 tokens; overlapping pairs are architecture/requirements and backend/database (both intentional near-miss boundaries covered by negative trigger cases).

### Changed
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` with the new command and version.
- Version bumped to `1.8.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; 39 support files; 54 trigger cases; description total ~1,299 tokens.
- Installer CLI tests: 13/13 passed. Tool tests: 9/9 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the routing matrix guidance.

## v1.7.0 - 2026-12-21

### Added
- `web-performance/scripts/check-budget.mjs`: reads a Lighthouse JSON report, applies default or file-based budgets (LCP 2500 ms, CLS 0.1, TBT 200 ms, transfer 1.6 MB), prints per-metric status, supports `--json` and `--budget`, and exits 1 when any metric is over budget.
- Lighthouse good/bad fixtures in `scripts/test-suite-tools.mjs` (9/9 tool tests).

### Changed
- `web-performance` links the budget checker; `SKILL.md` is ~1,093 tokens.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 39 support files (35 references + 4 helper scripts); corrected the reference count recorded for v1.6.0.
- Version bumped to `1.7.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; median ~986 tokens/SKILL.md (total 27,153; max ~1,196); description total ~1,299 tokens; 39 support files; 54 trigger cases.
- Installer CLI tests: 13/13 passed. Tool tests: 9/9 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the performance budget guidance.

## v1.6.0 - 2026-12-21

### Added
- `web-privacy-compliance/scripts/scan-trackers.mjs`: zero-dependency scanner for known third-party trackers (GTM, GA, Meta Pixel, Hotjar, Segment, Mixpanel, Amplitude, Clarity, TikTok, LinkedIn, HubSpot, Intercom, FullStory, Heap, Drift, Plausible, Matomo) that reports whether each hit looks consent-gated and exits 1 when a non-essential tag is not.
- Tracker fixtures in `scripts/test-suite-tools.mjs`: ungated tags, consent-gated tags, and a clean page (7/7 tool tests).

### Changed
- `web-privacy-compliance` now links the tracker scanner; `SKILL.md` is ~1,142 tokens.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 38 support files (35 references + 3 scripts) and the 7/7 tool-test result.
- Version bumped to `1.6.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; median ~986 tokens/SKILL.md (total 27,128; max ~1,196); description total ~1,299 tokens; 38 support files; 54 trigger cases.
- Installer CLI tests: 13/13 passed. Tool tests: 7/7 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the tracker scanner guidance and the red flags added in v1.5.0.

## v1.5.0 - 2026-12-21

### Added
- `web-orchestrator/references/execution-loop.md`: subagent execution model - one fresh worker per task with constructed context, per-task spec and quality review, integration ownership, final whole-branch review, rulings instead of stalls with four stop conditions, isolation and ownership rules, and failure handling.
- `web-test-automation/references/verification-loop.md`: ordered verification phases using the project's pinned toolchain (build, types, lint, tests, security, web quality checks, diff review), stop rules, no-cheat rules, and a report format.
- Red flags sections in `web-application-security` and `web-release-gates` for findings without evidence, scanner-only reviews, missing rollback, premature success claims, and self-sign-off.

### Changed
- `web-orchestrator` links the execution loop and stays within its 1,200-token target; `web-test-automation` links the verification loop.
- `scripts/validate-suite.mjs` now requires the execution-loop reference and its sections.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 37 support files and refreshed metrics (median ~986 tokens/SKILL.md, max ~1,196).
- Version bumped to `1.5.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; 37 support files (35 references + 2 scripts); 54 trigger cases; description overhead ~1,299 tokens.
- Installer CLI tests: 13/13 passed. Tool tests: 4/4 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the new references and red flags.

## v1.4.0 - 2026-12-21

### Added
- `web-ai-features` (27th skill, cross-cutting): AI feature scoping, context and prompt design, prompt-injection defense, structured output, side-effect authorization, PII-free logging, eval sets, cost and latency budgets, fallbacks, and release review. Includes `references/ai-feature-checklist.md` with 10 review sections and red flags.
- `web-content-ux-writing/references/i18n-localization.md`: i18n vs l10n model, copy rules (ICU messages, text expansion), engineering rules (`Intl`, `lang`/`dir`, RTL), translation workflow, SEO and accessibility, verification.
- `web-backend-api/references/payments-checklist.md`: PCI scope, checkout flow, webhooks and order state, money and ledger rules, security and operations, testing, release evidence, red flags.
- Trigger cases T-27P/T-27N and scenario SC-27 for AI features.

### Changed
- `web-content-ux-writing` and `web-backend-api` now link the new references.
- `scripts/validate-suite.mjs` registers `web-ai-features` in the cross-cutting phase (27-skill registry).
- `scripts/test-suite-cli.mjs` derives skill counts from the suite instead of hardcoding them.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for 27 skills, 35 support files, 54 trigger cases, and 27 scenarios. Always-on description overhead is ~1,299 tokens, within the 1,300 budget.
- Version bumped to `1.4.0` in `package.json` and suite documentation.

### Verified
- Static audit: PASS 27/27; 0 errors, 0 warnings; median ~984 tokens/SKILL.md (total 26,933; max ~1,199); description median ~48 tokens (max ~59; total ~1,299); progressive 27/27; 35 support files (33 references + 2 scripts); 54 trigger cases (27/27 skills).
- Installer CLI tests: 13/13 passed. Tool tests: 4/4 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model runs for the new skill and the updated case counts. Earlier trigger and operating results were recorded locally for the 26-skill version.

## v1.3.1 - 2026-12-21

### Changed
- `web-orchestrator` description now names delegation or parallel-work decisions as a trigger so task-packet guidance can load for multi-step coding work.
- `web-frontend-engineering` rules now require reporting unrelated security, accessibility, or data findings with severity and an owner instead of silently fixing or ignoring them.
- Refreshed token metrics: median `SKILL.md` ~984 tokens (max ~1,199, total 25,682); description median ~48 (max ~59, total ~1,251).

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings. Installer CLI tests 13/13, tool tests 4/4, eval checker tests 13/13.

### Not Yet Run / Open
- Agent-operating reruns of A1 (task packet) and A7 (out-of-scope findings) still failed after these changes (3/3 runs each). Results are in the local operating result sheet; further changes should wait for more evidence rather than overfit a single model and client.

## v1.3.0 - 2026-12-21

### Added
- `skills/web-orchestrator/references/repo-memory.md`: durable progress, decision, and handoff records for long-running work, with what to store, privacy/trust rules, resume steps, closeout, and anti-patterns.
- `skills/web-orchestrator/references/change-review.md`: review packet, review depth by risk, diff/correctness checks, evidence checks, and approve/request-changes/block verdicts for agent-written changes.
- `eval/agent-operating-cases.csv` with 12 agent-operating cases (A1-A12; A1-A5 required) and `eval/agent-operating-results-template.csv`.
- `scripts/check-eval-results.mjs`: validates local trigger, scenario, and operating result sheets and checks the release criteria; `scripts/test-suite-eval.mjs` covers it with 13 tests.

### Changed
- `skills/web-orchestrator/SKILL.md` and `skills/web-context-efficiency/SKILL.md` now link repository memory and change review; orchestrator verification covers memory records and review of agent-written changes.
- `scripts/validate-suite.mjs` requires the two new references and their required sections, validates `eval/agent-operating-cases.csv` (A1-A5 coverage), and includes the new eval files and scripts in its language checks.
- `package.json` adds `test:eval` and includes it in `npm test`; `.gitignore` excludes local agent-operating result sheets.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `docs/agent-compatibility.md`, and `eval/suite-eval-plan.md` for v1.3.0; the eval plan now defines 12 agent-operating cases, the result checker, and checker-based release criteria.
- Clarified in `README.md` and `skills/README.md` that English applies to repository content: the suite does not set or restrict the language an agent uses when replying to users.
- Version bumped to `1.3.0`.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; median ~984 tokens/SKILL.md (total 25,648; max ~1,199); description median ~48 tokens (max ~56; total ~1,239); progressive 26/26; 32 support files (30 references + 2 scripts); 52 trigger cases (26/26 skills); 12 operating cases (A1-A5 required); 18 repository docs/scripts language-checked.
- Installer CLI tests: 13/13 passed. Tool tests: 4/4 passed. Eval checker tests: 13/13 passed.

### Not Yet Run
- L3/L4 real-model trigger, scenario, and agent-operating runs remain pending; no real-model harness was available in this environment.

## v1.2.0 - 2026-12-21

### Added
- `skills/web-orchestrator/references/task-packet.md`: compact task packet template and rules covering goal/non-goals, source-of-truth context, scope and single-writer ownership, deliverables with evidence, tool/data/approval limits, stop conditions, and return format.
- `skills/web-orchestrator/references/agent-operating-rules.md`: agent operating rules for delegation and parallel work, tool and command safety, untrusted content and prompt injection, evidence and verification, human approval gates, escalation, and anti-patterns.
- Planned agent-operating checks A1-A5 in `eval/suite-eval-plan.md` for task packets, untrusted content, approval gates, failing verification, and parallel work.

### Changed
- `skills/web-orchestrator/SKILL.md` now points to the task packet and agent operating rules for delegated or multi-step work and adds a verification item for packet and single-writer ownership.
- `skills/web-context-efficiency/SKILL.md` now points to `web-orchestrator`'s task packet and operating rules for delegation, tool safety, approvals, and evidence.
- `scripts/validate-suite.mjs` now requires both agent-ready references and validates their required section headings.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, and `eval/suite-eval-plan.md` for v1.2.0, the agent-ready operating model, and refreshed token/support-file metrics.
- Version bumped to `1.2.0` in `package.json` and suite documentation; no new skill, no new trigger cases, and no description changes.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; median ~984 tokens/SKILL.md (total 25,614; max ~1,183); description median ~48 tokens (max ~56; total ~1,239); progressive 26/26; 30 support files (28 references + 2 scripts); 52 trigger cases (26/26 skills); required agent-ready references/sections present; language check PASS.
- Tool tests: 4/4 passed.
- Installer CLI tests: 13/13 passed.

### Not Yet Run
- Agent-operating checks A1-A5 and the L3/L4 real-model trigger and scenario evaluations remain pending; no real-model harness was available in this environment.

## v1.1.0 - 2026-12-21

### Added
- Multi-agent installer profiles for 24 clients: universal `.agents/skills`, OpenCode, Claude Code, Codex, Kiro, Cursor, GitHub Copilot/VS Code, Gemini CLI, Qwen Code, Cline, Roo Code, Kilo Code, Factory Droid, Devin/Windsurf, Junie, Augment Code, Letta Code, Command Code, Amp, Goose, OpenHands, Mistral Vibe, Warp, and OpenClaw.
- Installer options `--agent`, `--scope project|global`, `--list-agents`, `--dry-run`, and `--verify`; custom `--dest` remains available for unlisted clients.
- Verified safe replacement: `--force` stages each skill, verifies every file, swaps atomically, re-verifies, and restores the backup on failure; existing folders are skipped without `--force`.
- `docs/agent-compatibility.md` with verified project/global paths, aliases, per-client quirks, fallback guidance, and official source links.
- `eval/trigger-test-cases.csv` with 52 trigger cases (26 positive + 26 negative/near-miss) and `eval/trigger-results-template.csv`.
- `## Output, Handoff, and Stop` contract sections in all 26 skills, with explicit Output, Handoff, and Stop conditions.
- `package.json` scripts (`npm test`, `npm run validate`, `npm run test:cli`, `npm run test:tools`, `npm run list`, `npm run list:agents`).
- `.gitattributes` for consistent LF line endings and `.github/workflows/ci.yml` with a Node 20/22 matrix on Ubuntu, Windows, and macOS.
- `scripts/test-suite-cli.mjs` with 13 functional installer tests and `eval/suite-cli-test.json` test report.

### Changed
- Hardened all 26 skill descriptions to start with `Use when ...` and include a concise `Skip when ...` or `Skip for ...` boundary; median description ~48 tokens, max ~56.
- Updated `scripts/validate-suite.mjs` to require `license: MIT`, description skip boundaries, the Output/Handoff/Stop contract, trigger-case coverage, and English-only checks for new documentation and CSV templates.
- Updated validator token and description thresholds: warn at >280 description characters or >60 description tokens; error at >1024 characters.
- Updated `README.md`, `skills/README.md`, `docs/suite-blueprint.md`, and `eval/suite-eval-plan.md` for v1.1.0, multi-agent installation, trigger evaluation, and current token metrics.
- Extended `.gitignore` so local trigger result sheets (`eval/trigger-results-<YYYYMMDD>.csv`) stay out of version control.
- Version bumped to `1.1.0` across package metadata and suite documentation.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; median ~983 tokens/SKILL.md; description median ~48 tokens (max ~56, total ~1,239); progressive 26/26; 52 trigger cases (26/26 skills); language check PASS.
- Tool tests: 4/4 passed.
- Installer CLI tests: 13/13 passed.
- Installer profile map, global-scope resolution, and universal full-suite install are covered by the automated CLI tests in isolated temporary directories.

### Not Yet Run
- Live agent CLI integration with each profiled client was not executed in this environment; profile paths were verified against official documentation and covered by automated path-resolution tests in isolated directories.
- L3/L4 real-model trigger evaluation (52 cases) and scenario A/B evaluation (26 scenarios) were not executed in this environment: no agent CLIs, credentials, or model-harness access were available. Procedures and templates are ready in `eval/suite-eval-plan.md`.

## v1.0.2 - 2026-12-21

### Added
- MIT `LICENSE` for public release.
- `.gitignore` rules for local evaluation outputs, dependencies, and temporary files.
- Scenario-based A/B result sheet template in `eval/results-template.csv`.

### Changed
- Public repository contains only the original 26-skill suite, its tooling, and suite documentation.
- Made `suiteDir` in `eval/suite-audit.json` relative (`skills`) instead of an absolute local path.
- Updated repository documentation for standalone public use.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; language check PASS.
- Tool tests: 4/4 passed.

## v1.0.1 - 2026-12-21

### Changed
- Standardized all suite documentation in English (`README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `eval/suite-eval-plan.md`, `eval/suite-changelog.md`).
- Fixed a non-ASCII encoding artifact in `eval/suite-test-cases.csv` (`cliche`).

### Added
- English-only language hygiene check in `scripts/validate-suite.mjs`: flags accented Latin letters in skills, references, scripts, and documentation so non-English text cannot regress silently.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; language check passed.
- Tool tests: 4/4 passed.

## v1.0.0 - 2026-12-21

### Added
- 26 original Agent Skills in `skills/` covering 7 groups:
  - Planning and architecture (5): `web-orchestrator`, `web-discovery-scoping`, `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning`.
  - UX, UI, and content (3): `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing`.
  - Frontend and web quality (4): `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`.
  - Backend, data, security, and privacy (5): `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`, `web-privacy-compliance`.
  - QA, QC, automation, and release (4): `web-qa-strategy`, `web-qc-testing`, `web-test-automation`, `web-release-gates`.
  - DevOps, observability, analytics, and handover (4): `web-devops-deployment`, `web-observability-incident`, `web-analytics`, `web-maintenance-handover`.
  - Cross-cutting (1): `web-context-efficiency`.
- 26 reference templates/checklists and 2 zero-dependency HTML scanners (`scan-html-a11y.mjs`, `scan-html-seo.mjs`).
- Tooling: `scripts/validate-suite.mjs`, `scripts/install-suite.mjs`, `scripts/test-suite-tools.mjs`.
- Documentation: `skills/README.md`, `docs/suite-blueprint.md`, `eval/suite-eval-plan.md`, `eval/suite-test-cases.csv` (26 scenarios).
- Routing and A/B evaluation plan for the suite.

### Testing
- Static audit: PASS 26/26; 0 errors, 0 warnings; median ~853 tokens/SKILL.md; description median ~29 tokens; progressive 26/26; 28 support files; 2 scripts.
- Tool tests: 4/4 passed (bad/good fixtures for 2 HTML scanners).
- Install smoke test: installed 2 skills into a temp folder successfully; `--list` shows 26 skills totaling ~760 description tokens.
- Real-model A/B evaluation has not been run yet; the procedure is in `eval/suite-eval-plan.md`.

### Principles
- All skills, scripts, and documentation are original work authored in English for this repository.

## Template for the next version

```markdown
## v1.x.y - YYYY-MM-DD
### Changes
- Skill / file:
- Reason (which scenario, before/after score):
### Re-testing
- L1 static audit:
- L2 tool tests:
- L3 related scenarios:
```
