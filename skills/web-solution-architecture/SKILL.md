---
name: web-solution-architecture
description: Use when choosing a website stack, defining system boundaries, integrations, hosting, or recording architecture decisions. Skip when requirements are not ready or the task is implementation inside an approved architecture.
license: MIT
---

# Web Solution Architecture

Choose the simplest architecture that satisfies the requirements and constraints, and record why.

## Workflow

1. Extract drivers from `web-discovery-scoping` and `web-requirements-spec`: traffic profile, team skills, budget, time, existing systems, integrations, privacy/compliance, and growth expectations.
2. Sketch the system: rendering approach (static, SSR, SPA, hybrid), CMS/admin, API layer, database, authentication, file storage, background jobs, search, analytics, CDN, and third-party services.
3. Compare two or three viable options against explicit criteria. Prefer boring, managed, well-understood technology unless a requirement justifies complexity.
4. Define boundaries and contracts: who owns each data entity, API/event contracts, authentication flow, tenant boundaries, and failure behavior for each integration.
5. Define environments and topology: local, preview/staging, production, domains/DNS/TLS, secrets, backup and recovery, scaling, and cost guardrails.
6. Address cross-cutting concerns: caching, observability, rate limits, security controls, privacy data flows, deployment and rollback, migration from any legacy system.
7. Validate uncertain high-risk assumptions with a small spike or proof of concept and record the result.
8. Write ADRs for material decisions and walk them through review with engineering and operations.

## Rules

- No technology choice without a requirement or constraint that needs it.
- Include operational cost and who maintains it, not just license cost.
- Design for failure: timeouts, retries, fallbacks, and degraded behavior for every third party.
- Do not design microservices, queues, or multi-region for a small site without measured need.

## Output, Handoff, and Stop

- **Output:** decision record with options and trade-offs, component and data ownership, integration contracts, failure modes, environments, and operational ownership.
- **Handoff:** approved architecture and constraints to `web-database-design`, `web-devops-deployment`, and `web-delivery-planning`.
- **Stop:** critical runtime, backup, or recovery ownership is missing; data-residency or security constraints remain unresolved; cost or operations have no owner.

## Example

A clinic booking site uses a static/SSR marketing frontend, a small API service, managed PostgreSQL, object storage for documents, a managed identity provider for staff SSO, and a transactional email/SMS provider. The ADR notes why a single deployable service is sufficient at launch and which seam allows extraction later.

## Verification

- [ ] Every component traces to a requirement or constraint.
- [ ] Data flows and trust boundaries include personal, payment, and admin data.
- [ ] Integration failure modes, timeouts, and fallbacks are defined.
- [ ] Environments, backup/restore, deployment, and rollback are covered.
- [ ] Cost drivers and ownership are documented.
- [ ] Material choices have accepted ADRs.

## Anti-patterns

- Selecting technology because it is popular or CV-worthy.
- Diagrams with boxes but no data ownership or failure behavior.
- Ignoring operational burden, backups, or exit costs.
- Treating a proof of concept as a production architecture.

Use [ADR template](references/adr-template.md) for each material decision.
