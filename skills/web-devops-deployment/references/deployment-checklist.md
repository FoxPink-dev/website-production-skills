# Deployment and environment checklist

## Environments and configuration
- [ ] Local, preview, staging, production URLs/purposes documented.
- [ ] Config validation fails fast on missing/invalid env vars.
- [ ] Secrets live in a secret manager or encrypted environment store; never in git or client bundles.
- [ ] Staging uses sandbox third-party credentials; production keys are separate.
- [ ] Access to production/hosting/DB uses least privilege and MFA; leavers are removed.

## CI pipeline
- [ ] Dependency install uses the lockfile with safe cache key.
- [ ] Lint, typecheck, unit/integration tests, build, and artifact creation pass.
- [ ] Dependency/secret/SAST scans run with an agreed failure threshold.
- [ ] Artifact is built once and promoted; commit SHA traceable.
- [ ] Pipeline runtime and flaky tests monitored.

## CD and hosting
- [ ] Preview deploys per PR; staging auto; production requires approval.
- [ ] Migrations run in a separate controlled step and are backward compatible.
- [ ] Health/readiness check gates traffic shift; strategy (rolling/blue-green/canary) documented.
- [ ] Rollback to previous artifact and feature-flag kill switch tested.
- [ ] HTTPS redirect, HSTS, certificate renewal, and expiry alert active.
- [ ] CDN cache rules: hashed assets immutable long cache; HTML safe; purge on release.
- [ ] Compression and HTTP/2+ enabled; WAF/rate limits where appropriate.

## Data and operations
- [ ] Managed DB backups scheduled with retention; restore drill completed and dated.
- [ ] Uploads stored outside webroot/object storage with lifecycle and access rules.
- [ ] Queue workers and cron/scheduled jobs monitored with failure alerts.
- [ ] Logs/metrics retained and access-controlled; cost alerts configured.
- [ ] Runbook covers deploy, rollback, migration failure, certificate, storage, and incident contacts.
