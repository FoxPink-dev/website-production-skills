---
name: web-orchestrator
description: Use when starting or coordinating a website project, selecting delivery skills, deciding whether to delegate or parallelize work, or checking phase gates. Skip when one known skill covers the task and no routing or gate check is needed.
license: MIT
---

# Web Production Orchestrator

Route a website engagement from brief to stable operations. Load only the skills needed; keep decisions and evidence visible.

## Workflow

1. Classify the request: new site, feature, redesign, audit, launch, or incident. Use the full path for new or major work, the lite path for small low-risk changes.
2. Frame the work with `web-discovery-scoping`. Record goals, scope, constraints, risks, and owners. Gate G0 requires an accepted one-page brief.
3. Define the solution with `web-requirements-spec`, `web-solution-architecture`, and `web-delivery-planning`. Gate G1 requires testable requirements, ADR-backed architecture, and a phased plan.
4. Design before building with `web-information-architecture`, `web-visual-design-system`, and `web-content-ux-writing`. Pull in `web-privacy-compliance`, `web-seo`, and `web-auth-access` during design when data, search, or user roles exist. Gate G2 requires approved IA, design system, and content model.
5. Build in parallel streams:
   - Frontend: `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`.
   - Backend and data: `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`.
   - Measurement: `web-analytics`.
   Gate G3 requires an integrated build that passes local checks.
6. Verify independently: run `web-qa-strategy` first, then `web-qc-testing`, `web-test-automation`, and `web-release-gates`. Gate G4 requires signed test evidence and a go/no-go decision.
7. Launch with `web-devops-deployment` and `web-observability-incident`. Deploy stepwise, smoke-test production, and watch the monitoring window. Gate G5 requires verified production behavior.
8. Operate and improve with `web-maintenance-handover`, `web-analytics`, and the incident process. Gate G6 requires accepted ownership, runbooks, support terms, and a maintenance calendar.
9. Apply `web-context-efficiency` continuously. For delegated or multi-step work, use the [task packet](references/task-packet.md), [agent operating rules](references/agent-operating-rules.md), [repo memory](references/repo-memory.md), and [change review](references/change-review.md).

## Routing shortcuts

- Marketing site: discovery, requirements, IA/visual/content, frontend, SEO, analytics, accessibility, QC, release.
- Web app or portal: add architecture, database, backend API, authentication, security, and test automation.
- Audit or rescue: start from the riskiest gate (security, performance, quality, or operations), then backfill missing artifacts.
- Small change (lite path): inspect impact, implement, verify affected journeys, document rollback. Security, accessibility, and verification checks are never skipped.

## Output, Handoff, and Stop

- **Output:** phase route, gate status, decisions, open risks, and one owner per next action.
- **Handoff:** the current phase owner plus only the skills needed next; use `web-context-efficiency` for long-running work.
- **Stop:**
  - Scope, owner, or acceptance criteria are unknown for a material item.
  - A production change has no rollback path or the data migration is untested.
  - Secrets, personal data, or payment data may be exposed; pause and load `web-application-security` or `web-privacy-compliance`.
  - Required accessibility, legal, or client approval is missing.

## Example

For a clinic booking portal, route discovery to IA and visual design, load `web-auth-access` and `web-privacy-compliance` for patient data, then run database, API, security, QA, QC, automation, and release gates before launch.

## Verification

- [ ] Phase route and full/lite path are recorded.
- [ ] Each completed gate has an artifact, owner, and sign-off or explicit risk acceptance.
- [ ] Active skills match the current phase; unused skills are not loaded.
- [ ] Every open risk, assumption, and next action has one owner.
- [ ] Delegated work has a task packet, one writer per shared area, and memory for long work.
- [ ] Agent-written changes are reviewed against diff and evidence before gate acceptance.
- [ ] Stop conditions were checked before any production write or deploy.

## Anti-patterns

- Jumping from a one-line idea straight to code.
- Loading every skill at once or pasting whole references into the conversation.
- Treating a green build as release approval.
- Letting one person self-approve security-critical or go-live gates without evidence.

See [phase gates](references/phase-gates.md) and the agent references in step 9.
