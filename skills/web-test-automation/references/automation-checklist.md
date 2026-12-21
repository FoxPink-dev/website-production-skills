# Automation review checklist

## Strategy
- [ ] Critical journeys and P0/P1 requirements are mapped to automated/manual checks.
- [ ] Test levels fit the pyramid; E2E covers only flows that need a real browser.
- [ ] Manual-only areas (exploratory, UX judgment, real screen reader) are documented.

## Test quality
- [ ] Tests assert user-visible behavior, not implementation details.
- [ ] Selectors prefer roles/labels/text; test ids are stable and few.
- [ ] Each test creates its own data with unique identifiers and cleans up or uses isolated namespaces.
- [ ] No order dependence; parallel execution is safe.
- [ ] Time, timezone, locale, and random data are deterministic where needed.
- [ ] Web-first assertions and auto-wait are used; no fixed sleeps.
- [ ] Network interception is limited to external/unstable dependencies.

## Environment and safety
- [ ] Tests never call production write endpoints or real payment/email/SMS providers.
- [ ] Stripe/payment or third-party flows use sandbox accounts and test cards.
- [ ] Logs and artifacts do not contain secrets or real PII.
- [ ] Test users cover each role and tenant boundary.

## CI and diagnostics
- [ ] PR, preview, and nightly stages have clear scope and time budgets.
- [ ] Failure artifacts (trace, screenshot, video, console, network) are uploaded.
- [ ] Flaky tests are tracked with owner/deadline; retry count <= 1.
- [ ] Suite runtime and pass rate are monitored; failures block merge/deploy per policy.
- [ ] Visual snapshots mask dynamic content and have a review/update process.

## Coverage evidence
- [ ] Critical journey matrix updated after incidents/escaped bugs.
- [ ] Severe bug fixes have a regression test at the right level.
