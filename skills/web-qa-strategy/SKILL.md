---
name: web-qa-strategy
description: Use when planning quality assurance, test levels, environments, test data, risk coverage, or entry and exit criteria. Skip for test execution, automation code, or release approval.
license: MIT
---

# QA Strategy and Test Planning

Plan quality activities around risk and critical journeys so the team knows what to test, who owns it, and when a release is ready.

## Workflow

1. Review scope, requirements, architecture, and change history. Identify critical business journeys and high-risk areas (payments, auth, personal data, migrations, integrations, accessibility).
2. Build a risk matrix: likelihood × impact for each area. Allocate deeper testing and sign-off to high risks instead of spreading effort evenly.
3. Choose test levels and owners:
   - Static checks: review, lint, typecheck, schema/contract validation.
   - Unit/component tests: logic, validation, state, edge cases.
   - Integration/API/contract tests: database, queues, third parties, permissions.
   - E2E tests: a few critical journeys on real browsers.
   - Specialist checks: accessibility, performance, security, SEO, visual/responsive, i18n, UAT.
4. Define environments and test data: staging close to production, migration path, synthetic data, test accounts for each role, sandbox credentials, and cleanup. Never use production PII.
5. Define entry and exit criteria per milestone (aligned with gates), traceability from requirements to tests, defect severity definitions, and who accepts residual risk.
6. Select automation candidates: stable, high-value, frequent regression paths; leave exploratory and subjective checks manual. Ensure CI stages give fast feedback.
7. Define reporting: scope covered, pass/fail counts, blocked tests, open defects by severity, risk changes, and evidence links. Track escaped defects and flaky tests after release to improve.
8. Re-plan when scope or architecture changes; update the risk matrix and exit criteria.

## Output, Handoff, and Stop

- **Output:** risk-based test strategy with scope, test levels, environments, test data, entry and exit criteria, and ownership.
- **Handoff:** approved strategy to `web-qc-testing`, `web-test-automation`, and `web-release-gates`.
- **Stop:** a critical risk has no test owner, a safe production-like environment or test data is unavailable, or release authority and exit criteria are undefined.

## Example

For a booking launch: high risk = slot concurrency, payment, auth, reminder emails, and privacy consent. Plan contract tests for payment webhooks, concurrency tests for double-booking, role matrix tests, accessibility keyboard pass, mobile performance check, and UAT with receptionist workflow. Exit requires zero blocker/high defects and all P0 journeys passed on staging and production smoke.

## Verification

- [ ] Risk matrix covers all P0/P1 journeys and technical risk areas.
- [ ] Each requirement maps to at least one planned test.
- [ ] Test levels, owners, environments, data, and third-party sandboxes are set.
- [ ] Entry/exit criteria and defect severity are agreed.
- [ ] Automation candidates and CI feedback stages are identified.
- [ ] Reporting format and risk-acceptance owner are documented.

## Anti-patterns

- "Test everything" with no risk prioritization.
- Using production data or real customer accounts in tests.
- Counting test cases instead of coverage of critical journeys.
- Letting QA be the only owner of quality.
- Declaring exit without checking blocked or untested scope.

Use [test plan template](references/test-plan-template.md) to record the strategy.
