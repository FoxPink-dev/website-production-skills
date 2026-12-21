---
name: web-discovery-scoping
description: Use when clarifying a website idea, stakeholder goals, target users, scope, constraints, risks, or success metrics. Skip when scope, goals, and sponsors are already approved for delivery planning.
license: MIT
---

# Website Discovery and Scoping

Turn an idea or request into a concise, signed brief that the rest of the delivery can trust.

## Workflow

1. Collect the raw brief: business problem, current state, desired outcomes, deadline drivers, budget range, existing stack, accounts, brand assets, and known constraints.
2. Interview the decision-maker and at least one end-user representative. Separate must-have outcomes from nice-to-have ideas and record who can approve scope.
3. Define users and priority journeys: roles, entry points, jobs to be done, and what success looks like for each.
4. Map scope explicitly:
   - In scope: page types, flows, roles, integrations, languages, content ownership, data migration.
   - Out of scope: features, platforms, and future phases that will not be built now.
5. Surface risks and dependencies: third-party approvals, content readiness, legacy data quality, payment/legal review, hosting access, and fixed-date constraints.
6. Define measurable success metrics and the analytics events needed to observe them. Record a baseline if the site already exists.
7. Write the one-page brief, list open questions with owners, and request written sign-off. Feed the brief to `web-requirements-spec` and `web-delivery-planning`.

## Rules

- Separate the problem from a proposed solution; do not choose a framework here.
- Mark every unverified statement as an assumption with an owner and needed by date.
- State compliance needs as questions for qualified counsel, not as legal advice.
- If a critical unknown blocks scope or estimate, stop and ask instead of guessing silently.

## Output, Handoff, and Stop

- **Output:** one-page brief with problem, measurable KPIs, users and journeys, in/out scope, constraints, risks, assumptions, open questions, and sign-off.
- **Handoff:** approved brief to `web-requirements-spec` and `web-delivery-planning`.
- **Stop:** sponsor, budget, success metric, or scope authority is missing; regulatory questions go to counsel instead of being guessed.

## Example

For a clinic booking site, the brief records: reduce phone bookings by 30%, serve patients and receptionists, include search, booking, email/SMS reminders, and clinic admin, exclude telehealth and insurance claims, and flag health-data privacy and payment-gateway approval as risks.

## Verification

- [ ] Problem, measurable goals, and target users are stated.
- [ ] Scope in and scope out are both explicit.
- [ ] Constraints, dependencies, risks, and assumptions have owners.
- [ ] Success metrics and required tracking are testable.
- [ ] Open questions and a decision-maker sign-off are recorded.

## Anti-patterns

- A feature list with no business outcome or success metric.
- "Fast, modern, user-friendly" without measurable meaning.
- Hiding unresolved questions in footnotes.
- Starting design or coding before scope sign-off.

Use [discovery brief](references/discovery-brief.md) as the output template.
