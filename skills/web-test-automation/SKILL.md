---
name: web-test-automation
description: Use when adding automated tests, E2E smoke suites, CI test stages, fixtures, or reducing flaky tests for a website. Skip for manual test execution, QA strategy, or release sign-off.
license: MIT
---

# Test Automation for Websites

Automate stable, high-value checks that protect critical journeys and give fast, trustworthy feedback.

## Workflow

1. Pick automation targets from the risk matrix and critical journeys. Follow the test pyramid: many fast unit tests, contract/integration tests for APIs and data, and a small E2E suite for revenue/auth/core flows.
2. Use the project's existing test stack and conventions. If starting fresh, prefer a mainstream framework with good debugging artifacts and community support.
3. Design maintainable tests:
   - Select by role, label, or visible text first; use stable dedicated test ids only when needed.
   - One behavior per test; arrange data via API/factory; assert user-visible outcomes.
   - Avoid shared mutable state and order dependence; generate unique data per run.
   - Use deterministic clock/timezone/locale and explicit test accounts per role.
4. Isolate external dependencies: use sandbox/test mode or mocks at network boundaries. Never hit production payment/email/SMS providers or use real customer PII.
5. Write E2E flows with web-first assertions and automatic waiting. Never use fixed sleeps. Intercept third parties only when needed to make tests deterministic, and keep at least one smoke path against real staging integrations.
6. Configure CI stages:
   - PR: lint, typecheck, unit, component, affected integration/contract tests.
   - Preview/staging: smoke E2E on critical journeys, accessibility smoke where available.
   - Main/nightly: full regression, visual snapshots, cross-browser subset, dependency/security scans.
   - Save traces, screenshots, videos, and logs on failure as CI artifacts.
7. Control flakiness: quarantine flaky tests with an owner and deadline, diagnose root cause, and allow at most one retry to detect flake. Never use retries to hide real failures.
8. Track critical-journey coverage rather than a vanity coverage percentage. Add a regression test for every severe production bug where practical.

## Output, Handoff, and Stop

- **Output:** automated test suites, fixtures, CI stage, coverage and flake report, and reproducible run evidence.
- **Handoff:** stable suites and CI signal to `web-qc-testing`, `web-release-gates`, and `web-devops-deployment`.
- **Stop:** tests touch production or expose secrets, critical journeys are untested, or a failing or flaky suite blocks the release signal without an owner.

## Example

For booking: unit tests for slot validation and price calculation; API tests for authz, idempotent booking, and slot conflict; three E2E journeys (search and book, reschedule, cancel); visual snapshots for booking summary at two widths. Run E2E smoke on preview and full suite nightly; attach Playwright trace on failure.

## Verification

- [ ] Critical journeys are mapped to automated or explicitly manual tests.
- [ ] Tests pass from a clean install and are independent/parallel-safe.
- [ ] No fixed sleeps; web-first assertions and stable selectors used.
- [ ] Fixtures use synthetic data and reset per test with unique IDs.
- [ ] CI stages, artifacts, and failure reporting are configured.
- [ ] Flaky tests have owners and a quarantine/repair process.
- [ ] No external provider production side effects occur in tests.

## Anti-patterns

- Automating every manual edge case at the E2E layer.
- Brittle CSS/XPath selectors tied to layout.
- A test suite that depends on execution order or a shared database state.
- Including third-party login/captcha in critical automation without a test strategy.
- Increasing global timeouts to mask flakiness.

Use [automation checklist](references/automation-checklist.md) when reviewing a test suite, and the [verification loop](references/verification-loop.md) before claiming a change is verified.
