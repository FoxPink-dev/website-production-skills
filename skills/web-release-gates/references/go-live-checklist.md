# Go-live checklist and sign-off

## Release identity
- [ ] Version/tag/commit recorded; release notes list changes and known issues.
- [ ] Included requirements/fixes traced to test evidence.
- [ ] Config/env/secret diffs reviewed; no debug mode or test keys in production.

## Pre-deploy evidence
- [ ] QC summary: scope, pass/fail, defects by severity, residual risks.
- [ ] Critical automated tests green; smoke plan ready.
- [ ] Security: no open blocker/high (or signed risk acceptance).
- [ ] Accessibility, performance, SEO, analytics checks meet agreed gates.
- [ ] Database migration rehearsed on production-like data; backup taken/verified.
- [ ] Rollback/roll-forward steps and feature-flag owners documented.
- [ ] Monitoring dashboards/alerts active; on-call/incident channel known.
- [ ] Client/owner communication sent if user-visible impact or maintenance window exists.

## Deploy sequence
Record actual times and outcomes:
1. Backup/snapshot: ____
2. Migrate: ____
3. Deploy app/CDN/assets: ____
4. Smoke on flag-off / limited traffic: ____
5. Ramp traffic: ____

## Production smoke
- [ ] Home, key templates, sign-in, search, conversion flow, admin action.
- [ ] Emails/notifications delivered; webhooks processed.
- [ ] Assets/fonts/images load; no console/network errors.
- [ ] Redirects/canonical/robots/sitemap/404 correct.
- [ ] Analytics/conversion events arrive without PII.
- [ ] Error rate, latency, saturation normal during monitoring window.

## Decision
- Go/no-go: ______  Time: ______  Participants: ______
- Accepted risks / follow-ups (owner, due date):
- Rollback triggered? Time / action / result:
- Release closed by:
