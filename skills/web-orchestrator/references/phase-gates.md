# Phase gates and evidence

Use gates proportionally: the full path needs every gate; the lite path records only affected gates. A gate passes only when its evidence exists and an accountable owner accepts it.

| Gate | After | Required evidence | Accountable |
|------|-------|-------------------|-------------|
| G0 Frame | Discovery | One-page brief with goals, KPIs, users, scope in/out, constraints, risks, assumptions, open questions | Client/product owner |
| G1 Define | Requirements, architecture, plan | Requirement IDs with acceptance criteria, NFR targets, ADR(s), estimate range, milestones, owners, change process | Product + tech lead |
| G2 Design | IA, visual system, content | Sitemap and flows, page-state specs, design tokens and component states, content model, design review notes, privacy/SEO/auth inputs | Design lead + product |
| G3 Build | Frontend, backend, data, security, analytics | Integrated build, green lint/typecheck/tests, reviewed API/schema, threat model, authz matrix, analytics events, resolved or accepted design deviations | Tech lead |
| G4 Verify | QA, QC, automation, security/a11y/perf checks | Requirement-to-test trace, pass/fail summary, bug list with severity, automated critical journeys, a11y and performance evidence, no open blocker/high defect | QA/QC lead |
| G5 Launch | Deployment and observability | Go/no-go checklist, backup and rollback plan, migration plan, smoke results, monitoring window, owner on call | Release manager |
| G6 Handover | Maintenance and analytics | Access and ownership transfer, architecture/runbooks, backup restore proof, support/SLA terms, maintenance calendar, KPI dashboard | Product owner + support lead |

## Risk acceptance

A gate may pass with a known issue only when the record states: issue, impact, workaround, owner, expiry date, and who accepted the risk. Security, privacy, legal, or accessibility blockers cannot be silently waived.

## Lite path

For a small change, record: change intent, affected files/routes, test evidence for the affected journey, and rollback or revert step. Escalate to the full path when the change touches authentication, authorization, payments, personal data, schema migrations, or shared infrastructure.
