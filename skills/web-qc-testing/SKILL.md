---
name: web-qc-testing
description: Use when executing functional and regression website tests, designing test cases, reporting bugs, or signing off a build. Skip for QA planning, automation framework work, or release go/no-go.
license: MIT
---

# QC and Functional Testing

Execute risk-based testing on the built product, produce reproducible defect evidence, and sign off only what was actually verified.

## Workflow

1. Read the requirements, acceptance criteria, designs, and QA plan. Build test cases with IDs and traceability for every P0/P1 requirement.
2. Apply test design techniques: positive, negative, boundary, equivalence classes, decision tables, state transitions, permission/role matrix, and data variations. Include exploratory sessions for unfamiliar areas.
3. Define the browser/device matrix from analytics, support policy, and risk; test responsive breakpoints and orientation. Cover slow network, offline/retry, timezone, locale, and back/forward navigation on critical flows.
4. Execute functional checks:
   - Navigation, links, redirects, 404/500, browser back/refresh.
   - Forms: validation, server errors, preserved input, double-submit, uploads.
   - Auth and roles: login/logout, reset, session expiry, forbidden routes, tenant separation.
   - Core business flows: search/filter/pagination, cart/booking, payment sandbox/3DS, refunds/cancellations, notifications/emails, CSV import/export.
   - API-level checks: status, schema, error shape, idempotency, pagination, authz boundary.
5. Run non-functional smoke checks where relevant: keyboard/accessibility basics, image/asset failures, console errors, slow network, analytics events, SEO metadata.
6. Log defects with unique ID, build/environment, preconditions, exact steps, expected/actual, evidence (screenshot/video/log/request ID), severity/priority, affected roles/data. Search for duplicates first. Update status after retest.
7. Manage regression: keep a stable critical regression pack, add a test for every fixed severe bug, and rerun affected areas after changes.
8. Report results honestly: scope tested, pass/fail, blocked/not-run items, defect summary, residual risks, evidence links. Recommend pass/fail; the accountable owner signs off.

## Output, Handoff, and Stop

- **Output:** executed test cases with evidence, severity-ranked bug reports, retest results, and a clear QC sign-off or rejection.
- **Handoff:** verified build and open defects to `web-test-automation`, `web-release-gates`, and `web-devops-deployment`.
- **Stop:** a critical or high defect is open, required regression evidence is missing, or the test environment differs from release without disclosure.

## Example

Test case `TC-BOOK-07`: given two customers try to book the last 10:00 slot, when both submit, then exactly one booking succeeds and the other sees three alternative slots with details preserved. Execute in two browser sessions; verify database/API state and reminder email only for the successful booking.

## Verification

- [ ] Every P0/P1 requirement has traced test cases and results.
- [ ] Role/permission negative cases and tenant isolation were tested.
- [ ] Browser/device/responsive and critical flow matrix executed.
- [ ] Defects have reproducible steps, evidence, severity, and owner.
- [ ] Fixed defects retested; regression pack updated.
- [ ] Sign-off lists scope, results, blocked/not-run items, and residual risk.

## Anti-patterns

- Only testing the happy path with perfect seed data.
- Reporting "passed" when parts of scope were blocked or skipped.
- Screenshot-only bug reports with no steps or environment.
- Treating retest as optional after a fix.
- Using production data for test accounts.

See [bug report template](references/bug-report-template.md) for defect records.
