---
name: web-requirements-spec
description: Use when turning an approved website brief into user stories, acceptance criteria, non-functional requirements, or a definition of ready. Skip when discovery is still unapproved or the task is solution architecture.
license: MIT
---

# Web Requirements Specification

Convert the discovery brief into a versioned, testable requirement set that design, engineering, and QC can share.

## Workflow

1. Break the brief into epics and user stories using `As a <role>, I want <capability>, so that <outcome>`. Give every item a stable ID.
2. Write observable acceptance criteria in Given/When/Then form. Cover happy path, validation errors, permission boundaries, empty/loading/error states, and recovery.
3. Derive measurable non-functional requirements (NFRs) instead of vague adjectives: performance budgets, WCAG 2.2 AA target, supported browsers/devices, availability, backup/RPO/RTO, privacy/retention, security controls, SEO/indexability, i18n, observability.
4. Define UX content and data requirements alongside behavior: fields, states, roles, notifications, audit events, and integrations.
5. Build a traceability table linking each requirement to its page/flow, design reference, test case or automated test, and owner.
6. Resolve conflicts and ambiguities with the product owner; mark priorities (must/should/could) and version the spec. Freeze the version at Gate G1.
7. Hand off to `web-qa-strategy` and `web-solution-architecture`. Any later change follows the change-control process in `web-delivery-planning`.

## Rules

- Avoid words like "fast", "easy", "secure", or "intuitive" unless a threshold or check defines them.
- Each acceptance criterion must be decidable as pass/fail by someone other than the author.
- Include negative and abuse cases for auth, payments, uploads, and personal data.
- Do not prescribe implementation details unless they are a real constraint.

## Output, Handoff, and Stop

- **Output:** traceable stories with testable acceptance criteria, NFR targets, edge and abuse cases, assumptions, and a definition of ready.
- **Handoff:** approved requirements baseline to `web-solution-architecture`, `web-qa-strategy`, and `web-delivery-planning`.
- **Stop:** acceptance criteria are not testable, priorities conflict, or legal and compliance obligations have no qualified owner.

## Example

`REQ-AUTH-03`: As a registered user, I want to reset my password by email so that I can regain access.
- Given a registered email, when I request a reset, then a single-use link is sent and no account existence is revealed on screen.
- Given an expired or reused token, when I open the link, then I see an actionable error and can request a new link.
- Non-functional: reset token expires within 30 minutes; every request is rate-limited and logged without the token value.

## Verification

- [ ] Every must-have story has an ID, role, outcome, and acceptance criteria.
- [ ] Criteria cover happy, negative, permission, and edge/error states.
- [ ] NFRs have numeric or observable targets and a verification method.
- [ ] Every requirement maps to at least one test or manual check.
- [ ] Open ambiguities are closed or recorded as accepted assumptions.

## Anti-patterns

- Acceptance criteria that repeat the story instead of defining observable behavior.
- Hiding NFRs in a separate document nobody tests.
- Writing implementation tasks as user outcomes.
- Changing frozen requirements without impact analysis.

See [acceptance criteria guide](references/acceptance-criteria.md) for patterns and NFR categories.
