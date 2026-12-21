---
name: web-devops-deployment
description: Use when setting up environments, CI/CD pipelines, hosting, secrets, caching/CDN, backups, or deployment automation. Skip for incident response, performance tuning, or release go/no-go.
license: MIT
---

# DevOps and Deployment

Make builds repeatable, environments consistent, secrets safe, and releases reversible.

## Workflow

1. Define environments: local, preview per change, staging, production. Document URL, purpose, data rules, access, and which third-party sandboxes connect. Keep configuration in validated env vars; no secrets in the repository or client bundle.
2. Build CI:
   - Install from lockfile, cache safely keyed by lockfile.
   - Run lint, typecheck, unit/integration tests, build, and artifact integrity checks.
   - Run dependency and secret scanning; fail on agreed severity.
   - Store one immutable artifact per commit and promote it across environments.
3. Build CD:
   - Preview deploy for pull requests, staging on main branch merge, production behind explicit approval.
   - Run database migrations as a controlled step with backward compatibility; stop on failure.
   - Use rolling, blue/green, or canary strategy suitable for the app; health check before shifting traffic.
   - Keep rollback to previous artifact and feature-flag kill switch one action away.
4. Configure hosting, CDN, DNS, TLS:
   - Redirect HTTP to HTTPS, HSTS, automated certificate renewal and expiry alerts.
   - Cache rules: hashed static assets long-lived immutable; HTML short/no-cache or purged on deploy; purge on release.
   - Compression (Brotli/gzip), HTTP/2+, WAF/rate limits where appropriate, origin protection.
5. Protect data and state: encrypted managed database, automated backups with retention, periodic restore drill, object storage for uploads with lifecycle rules, queue workers and scheduled jobs monitored, secrets rotated.
6. Operate securely: least-privilege deploy/CI tokens, MFA on provider accounts, audit trail, environment access review, cost alerts, and infrastructure as code where it reduces drift.
7. Verify pipeline on a staging deploy: build, migration, deploy, health check, smoke test, rollback test. Record runbook and ownership.

## Output, Handoff, and Stop

- **Output:** reproducible pipeline and environment config, secret-handling rules, migration and rollback steps, smoke-test result, and deployment record.
- **Handoff:** deployed release and runbook to `web-observability-incident`, `web-release-gates`, and `web-maintenance-handover`.
- **Stop:** a migration or destructive change is untested, backup or rollback is missing, a secret is exposed, or the smoke test or monitoring window is absent.

## Example

A pipeline runs install, lint, test, build once, uploads the artifact, scans dependencies, deploys a PR preview, deploys staging on merge, and requires manual approval for production. Production runs migration (expand-only), deploys canary 10%, runs smoke checks, then shifts traffic. Rollback redeploys the previous artifact and flips the feature flag off.

## Verification

- [ ] Environments documented; config validated and no secrets in repo/client.
- [ ] CI checks lockfile install, lint, tests, build, scans, and immutable artifact.
- [ ] Production deploy needs approval and has health checks and rollback path.
- [ ] Staging pipeline and rollback rehearsed; migration compatibility verified.
- [ ] HTTPS/HSTS/TLS renewal, cache rules, CDN purge, backups, and restore tested.
- [ ] Least-privilege CI/hosting access, audit trail, and cost alerts configured.

## Anti-patterns

- Deploying from a developer laptop or unversioned build.
- Long-lived cloud keys in CI secrets instead of short-lived federation/OIDC where supported.
- Caching HTML forever or never purging assets after deploy.
- Backups that have never been restored.
- Manual console changes with no record or drift detection.

Use [deployment checklist](references/deployment-checklist.md) when setting up or reviewing a pipeline, and [feature flags](references/feature-flags.md) for progressive delivery and kill switches.
