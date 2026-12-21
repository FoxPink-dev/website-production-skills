# Website Production Skills Suite (v1.0.2)

An original set of **26 Agent Skills** covering the full website delivery lifecycle: discovery & scoping -> requirements -> architecture -> planning -> UX/UI/content -> frontend -> database/backend/auth/security/privacy -> QA/QC/automation -> release -> DevOps/observability/analytics -> handover & maintenance.

- **Language**: all skills, references, scripts, and documentation are **English only**.
- **Size**: 26 `SKILL.md` files, 28 support files (26 references + 2 HTML scan scripts), ~22.0k total tokens of content; **median ~853 tokens/skill**, **description median ~29 tokens**.
- **Original work**: independently authored and maintained in this repository.
- **Static checks**: `PASS` 26/26, 0 errors, 0 warnings; both HTML scan scripts pass 4/4 fixtures; subset install smoke test passed; English-only language check passed.

## Installation

The suite uses the standard OpenCode/Claude `SKILL.md` layout: each folder is an `id`, and frontmatter contains `name` + `description`. Install only the skills you need to save per-step token overhead.

```powershell
# List skills and per-skill token cost
node scripts/install-suite.mjs --list

# Install by phase (recommended)
node scripts/install-suite.mjs --dest C:\path\to\project\.opencode\skills `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec,web-solution-architecture,web-delivery-planning

# Install all 26 skills (description overhead ~760 tokens per step while the agent runs)
node scripts/install-suite.mjs --dest C:\path\to\project\.opencode\skills --force
```

> Never point the `skills` config directly at the repository's `skills/` folder during tests. Always install into a test project with selective `--ids`.

## Catalog of 26 skills

Legend: **Ref** = reference file under `references/`, **Script** = executable script.

### 1. Planning & architecture (5)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-orchestrator` | Start or coordinate a website project, route skills by phase, enforce gates | ~1021 | Ref: phase-gates |
| `web-discovery-scoping` | Clarify the idea, stakeholders, goals, scope, constraints, risks, KPIs | ~677 | Ref: discovery-brief |
| `web-requirements-spec` | Turn the brief into user stories, acceptance criteria, NFRs, definition of ready | ~766 | Ref: acceptance-criteria |
| `web-solution-architecture` | Choose the stack, system boundaries, integrations, hosting, write ADRs | ~746 | Ref: adr-template |
| `web-delivery-planning` | Estimates, milestones, dependencies, critical path, scope-change control | ~786 | Ref: plan-template |

### 2. UX / UI / content (3)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-information-architecture` | Sitemap, URLs, navigation, user flows, page states, wireframe specs | ~804 | Ref: ux-spec |
| `web-visual-design-system` | Art direction, design tokens, component states, responsive rules, anti-AI-slop review | ~835 | Ref: design-review |
| `web-content-ux-writing` | CMS content model, microcopy, error/empty states, SEO/accessibility content, localization | ~751 | Ref: content-model |

### 3. Frontend & web quality (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-frontend-engineering` | Implement UI, components, routing, forms, data fetching, responsive behavior, builds | ~955 | Ref: frontend-checklist |
| `web-accessibility` | Design, implement, or audit WCAG 2.2 AA | ~899 | Ref: wcag-checklist; Script: `scan-html-a11y.mjs` |
| `web-seo` | Technical/on-page SEO, metadata, structured data, crawling, migrations | ~814 | Ref: seo-checklist; Script: `scan-html-seo.mjs` |
| `web-performance` | Set budgets, diagnose LCP/INP/CLS/TTFB, optimize and re-measure | ~918 | Ref: vitals-playbook |

### 4. Backend, data, security & privacy (5)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-database-design` | Data models, schemas, constraints, indexes, migrations, backups, retention | ~873 | Ref: schema-review |
| `web-backend-api` | API contracts, validation, authz, idempotency, concurrency, jobs, caching, reliability | ~867 | Ref: api-checklist |
| `web-auth-access` | Login, sessions, OAuth/OIDC, MFA, RBAC, multi-tenancy, audit logs | ~823 | Ref: authorization-matrix |
| `web-application-security` | Threat modeling, OWASP, secrets, headers, uploads, SSRF, findings and retesting | ~926 | Ref: threat-checklist |
| `web-privacy-compliance` | Data inventory, consent/cookies, retention, DSAR, processors, privacy notices | ~964 | Ref: data-inventory |

### 5. QA / QC / automation / release (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-qa-strategy` | QA planning, risk matrix, test levels, environments/data, entry/exit criteria | ~776 | Ref: test-plan-template |
| `web-qc-testing` | Design and execute functional/regression tests, bug reports, sign-off | ~818 | Ref: bug-report-template |
| `web-test-automation` | Unit/contract/E2E tests, fixtures, CI test stages, flaky-test control | ~857 | Ref: automation-checklist |
| `web-release-gates` | Go/no-go decisions, production smoke tests, rollback triggers, monitoring windows | ~856 | Ref: go-live-checklist |

### 6. DevOps, operations & handover (4)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-devops-deployment` | Environments, CI/CD, secrets, CDN/TLS, backup/restore, deployments | ~868 | Ref: deployment-checklist |
| `web-observability-incident` | Logs/metrics/traces, SLOs/alerts, runbooks, incident response, postmortems | ~853 | Ref: incident-runbook |
| `web-analytics` | KPI trees, event taxonomy, consent-aware tags, UTM rules, dashboards | ~851 | Ref: event-taxonomy |
| `web-maintenance-handover` | Transfer assets/accounts, documentation, SLAs, maintenance calendar, client training | ~829 | Ref: handover-checklist |

### 7. Cross-cutting (1)

| Skill ID | When to use | Tokens | Support |
|----------|-------------|------:|---------|
| `web-context-efficiency` | Multi-file or long-session work: save tokens, avoid re-reading, prevent context drift | ~862 | Ref: token-budget |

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
# Static audit of the whole suite (frontmatter, tokens, sections, links, risk patterns, script syntax, language)
node scripts/validate-suite.mjs

# Functional tests for the 2 HTML scan scripts (bad/good fixtures)
node scripts/test-suite-tools.mjs

# Outputs: eval/suite-audit.json, eval/suite-tools-test.json
```

26-scenario test cases and the real-model A/B procedure: [`../eval/suite-eval-plan.md`](../eval/suite-eval-plan.md), [`../eval/suite-test-cases.csv`](../eval/suite-test-cases.csv).

## Anatomy of a skill

```text
skills/<skill-id>/
├─ SKILL.md                 # frontmatter + Workflow + Rules/Example + Verification + Anti-patterns
├─ references/*.md          # checklists/templates loaded on demand (progressive disclosure)
└─ scripts/*.mjs            # executable helpers with zero dependencies
```

Each `description` starts with `Use when ...` so agents discover the trigger; `name` matches the folder `id`; all skill and script content is English. No `TODO/TBD` placeholders and no dangerous command patterns.
