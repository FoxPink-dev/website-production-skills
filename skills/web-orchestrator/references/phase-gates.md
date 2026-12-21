# Phase gates and evidence

Use gates proportionally: the full path needs every gate; the lite path records only affected gates. A gate passes only when its evidence exists and an accountable owner accepts it.

| Gate | After | Required evidence | Accountable |
|------|-------|-------------------|-------------|
| G0 Frame | Discovery | One-page brief with goals, KPIs, users, scope in/out, constraints, risks, assumptions, open questions | Client/product owner |
| G1 Define | Requirements, architecture, plan | Requirement IDs with acceptance criteria, NFR targets, ADR(s), estimate range, milestones, owners, change process | Product + tech lead |
| G2 Design | IA, visual system, content | Sitemap and flows, page-state specs, design tokens and component states, content model, design review notes, privacy/SEO/auth inputs | Design lead + product |
| G3 Build | Frontend, backend, data, security, analytics | Integrated build, green lint/typecheck/tests, reviewed API/schema, threat model, authz matrix, analytics events, task packet artifact for multi-file or delegated work, resolved or accepted design deviations | Tech lead |
| G4 Verify | QA, QC, automation, security/a11y/perf checks | Requirement-to-test trace, pass/fail summary, bug list with severity, automated critical journeys, a11y and performance evidence, no open blocker/high defect | QA/QC lead |
| G5 Launch | Deployment and observability | Go/no-go checklist, backup and rollback plan, migration plan, smoke results, monitoring window, owner on call | Release manager |
| G6 Handover | Maintenance and analytics | Access and ownership transfer, architecture/runbooks, backup restore proof, support/SLA terms, maintenance calendar, KPI dashboard | Product owner + support lead |

## Routing by request shape

Use this to pick the first skills. It is a starting point, not a closed list; add skills when the work actually needs them.

| Request signal | Start with | Add when | Path |
|----------------|------------|----------|------|
| New site, major redesign, replatform | `web-discovery-scoping`, then `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning` | Design, build, verify, launch, and handover phases as they arrive | Full |
| Small fix, copy change, config tweak | The single matching skill | Verification of the affected journey, rollback note | Lite |
| Audit or rescue with unclear risk | The riskiest area: `web-application-security`, `web-performance`, `web-accessibility`, `web-seo`, or `web-qa-strategy` | Backfill the missing artifacts, then plan the fixes | Full if findings are high |
| Launch readiness | `web-release-gates` | `web-devops-deployment`, `web-observability-incident`, `web-qc-testing` | Full |
| Live incident or outage | `web-observability-incident` | `web-devops-deployment` for rollback, `web-auth-access` or `web-application-security` if a breach is suspected | Full |
| AI feature (chat, search, generation) | `web-ai-features` | `web-backend-api`, `web-frontend-engineering`, `web-application-security`, `web-privacy-compliance`, `web-performance` | Full with eval evidence |
| Payments or commerce | `web-backend-api` (payments checklist) | `web-auth-access`, `web-application-security`, `web-privacy-compliance`, `web-database-design` | Full |
| Multi-language or multi-region | `web-content-ux-writing` (i18n reference) | `web-frontend-engineering`, `web-seo`, `web-accessibility` | Full or lite by scope |
| Consent, tracking, DSAR, data inventory | `web-privacy-compliance` | `web-analytics` for tags, `web-database-design` for retention | Full |
| Conversion or traffic problem | `web-analytics` | `web-seo`, `web-performance`, `web-content-ux-writing`, `web-visual-design-system` | Lite to full |
| Accessibility complaint or legal exposure | `web-accessibility` | `web-frontend-engineering`, `web-qc-testing`, `web-release-gates` | Full |
| Cannot plan or estimate the work | `web-delivery-planning` | `web-orchestrator` for sequencing | Lite |
| Design system or visual inconsistency | `web-visual-design-system` | `web-information-architecture`, `web-frontend-engineering` | Full or lite |
| Post-launch ownership transfer | `web-maintenance-handover` | `web-observability-incident`, `web-analytics` | Full |
| No idea what is needed | Ask three questions: what outcome and who uses it, what risk (money, health, auth, personal data), and what artifacts already exist. Then route above. | | Triage |

## Risk acceptance

A gate may pass with a known issue only when the record states: issue, impact, workaround, owner, expiry date, and who accepted the risk. Security, privacy, legal, or accessibility blockers cannot be silently waived.

## Lite path

For a small change, record: change intent, affected files/routes, test evidence for the affected journey, and rollback or revert step. Escalate to the full path when the change touches authentication, authorization, payments, personal data, schema migrations, or shared infrastructure.
