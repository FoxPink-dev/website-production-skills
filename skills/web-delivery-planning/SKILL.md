---
name: web-delivery-planning
description: Use when estimating website work, sequencing milestones, planning sprints or releases, or controlling scope changes. Skip for requirements writing, architecture selection, or task routing.
license: MIT
---

# Web Delivery Planning and Estimation

Turn an approved scope into a realistic, risk-aware plan with clear milestones, owners, and change control.

## Workflow

1. Break scope into deliverables and work packages across discovery, design, content, build, QA, deployment, and handover. Include client review and approval time.
2. Map dependencies and the critical path: content and brand assets, third-party accounts, API access, legal review, migration windows, and environment provisioning.
3. Estimate each work package as a range (optimistic, likely, pessimistic) using analogous work or three-point estimating. Add explicit contingency for high-uncertainty items; do not hide it as padding.
4. Define milestones and exit criteria aligned with the gates in `web-orchestrator`. Decide what overlaps safely (for example, design system before all pages; API contract before parallel FE/BE).
5. Plan releases: MVP scope, later increments, feature flags, migration order, and content deadlines. Identify what can ship independently.
6. Define team roles and decision rights (who builds, reviews, approves, and accepts risk). Set a short cadence for progress, blockers, and demo.
7. Maintain a risk register with owner, trigger, response, and review date. Publish the change-control rule: any scope change gets an impact note on schedule, cost, quality, and risk before acceptance.
8. Track progress by completed, verified deliverables, not by hours spent or percentage guesses.

## Rules

- Estimates are ranges, not single-point promises; state assumptions behind them.
- QA, accessibility, security review, and deployment time are planned work, not slack.
- Content and third-party approvals are on the critical path when they can block launch.
- Do not compress testing to recover a late schedule; reduce scope or move the date instead.

## Output, Handoff, and Stop

- **Output:** phased milestone plan with estimate ranges, dependencies, QA/security/release work, risk register, assumptions, and change-control rules.
- **Handoff:** baselined plan to `web-orchestrator`, phase owners, and `web-qa-strategy`.
- **Stop:** the commitment exceeds available capacity, mandatory quality or security work is unscheduled, dependencies or content deadlines are unowned, or no one can approve scope changes.

## Example

For a six-week booking MVP, plan week 1 discovery and architecture, weeks 2–3 IA/design/content with API contract by day 8, weeks 3–5 parallel frontend/backend, week 5 QC and automation, and week 6 staged launch and handover. Reserve two review days per client approval and a 15% contingency for the SMS provider integration.

## Verification

- [ ] Every in-scope requirement and deliverable has an owner and estimate range.
- [ ] Dependencies, approval lead times, and the critical path are visible.
- [ ] Milestones include objective exit criteria and review dates.
- [ ] QA, security, accessibility, deployment, and handover are scheduled.
- [ ] Risks have triggers and owners; change control is documented.
- [ ] The plan shows a realistic MVP boundary and release sequence.

## Anti-patterns

- A task list with no dependencies or review time.
- Estimating only coding and treating QA/content/deployment as free.
- Silent scope additions that never adjust date or budget.
- Reporting "90% done" for weeks without a verified deliverable.

Use [delivery plan template](references/plan-template.md) to capture the plan.
