---
name: web-release-gates
description: Use when preparing a release, go/no-go decision, production smoke test, rollback plan, or post-deploy verification. Skip for test execution, deployment implementation, or incident handling.
license: MIT
---

# Release Quality Gates

Decide with evidence whether a build is ready for production, deploy in a controlled way, verify real journeys, and keep rollback ready.

## Workflow

1. Freeze and identify the release: version/tag/commit, included requirements and fixes, known issues, config/env changes, migrations, feature flags, and third-party changes. Write concise release notes.
2. Collect gate evidence before go/no-go:
   - QA/QC sign-off with scope and defect summary; all P0 journeys pass.
   - Automated critical tests green; security checks have no open blocker/high unless formally accepted.
   - Accessibility, performance, SEO, and analytics checks meet agreed gates.
   - Database migration and backup/restore plans rehearsed on staging; rollback or roll-forward path named.
3. Prepare production prerequisites: backup/snapshot, migration order, feature flags off by default, secrets/env validated, DNS/TLS/certificates valid, monitoring dashboards and alerts active, on-call/incident contact available, maintenance/communication if needed.
4. Deploy stepwise: apply backward-compatible migration, deploy app, enable flags for limited accounts, then expand. Watch errors, latency, saturation, and business metrics against baseline.
5. Run production smoke tests on real critical journeys using safe test accounts/data: sign-in, search, booking/cart/payment sandbox or low-value flow per policy, emails/notifications, admin actions. Check redirects, 404s, sitemap/robots, analytics events, and cache behavior.
6. Define rollback triggers in advance (smoke failure, elevated 5xx, payment failure, data corruption). Roll back app/flag quickly; handle database with forward-fix or restore plan only with explicit decision. Preserve logs/evidence.
7. Record go/no-go decision, participants, timestamp, smoke results, monitoring window, and any accepted risks. After the window, confirm stability and close the release.
8. If a problem occurs, switch to `web-observability-incident`; do not debug destructively in production.

## Output, Handoff, and Stop

- **Output:** go/no-go record with evidence links, accepted risks, conditions, rollback triggers, and the monitoring window.
- **Handoff:** approved release decision to `web-devops-deployment`, `web-observability-incident`, and `web-maintenance-handover`.
- **Stop:** a gate lacks evidence, rollback or on-call ownership is missing, a critical security, privacy, or accessibility defect is open, or production smoke checks are undefined.

## Example

For a booking release: deploy migration adding nullable columns, deploy app with new checkout behind a flag, smoke-test receptionist + customer bookings, enable flag for 10% traffic, watch booking success rate/error rate for 30 minutes, then enable fully. Rollback = disable flag; app rollback remains available; migration is backward compatible.

## Verification

- [ ] Release artifact, scope, notes, migrations, flags, and known issues recorded.
- [ ] Gate evidence from QA, security, accessibility, performance, SEO, analytics attached.
- [ ] Backup and rollback/roll-forward plan verified; owners named.
- [ ] Production smoke tests passed on critical journeys.
- [ ] Monitoring window completed with metrics stable or incident opened.
- [ ] Go/no-go decision and residual risks signed by accountable owner.

## Anti-patterns

- Deploying Friday evening with no rollback and no on-call.
- Running untested migrations directly on production.
- Treating "works on my machine" or staging-only checks as production proof.
- Turning on all flags at once for all users.
- Declaring success without checking real user journeys and logs.

## Red flags

- Go-live with no rollback path, or no one able to execute it.
- Smoke tests skipped or run only after success is announced.
- Success declared before the monitoring window closes.
- A migration without rehearsal, backup, or restore proof.
- Sign-off by the same person who wrote and deployed the change.

Use [go-live checklist](references/go-live-checklist.md) for the sign-off record.
