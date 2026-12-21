# Handover and maintenance checklist

## Ownership and access
- [ ] Repo, hosting/CDN, DNS/domain, TLS, DB/storage, CMS, analytics, email/SMS, payment accounts listed with owner and renewal date.
- [ ] Domain and certificates are under client-owned accounts or documented registrar contacts.
- [ ] Access transferred via password manager/invitations; MFA enforced on admin accounts.
- [ ] Former contractor/temp accounts removed; production access review completed.
- [ ] Billing and plan limits/quota owners confirmed.

## Documentation and runbooks
- [ ] Architecture/data-flow diagram and service URLs.
- [ ] Local setup and env var reference (no secret values).
- [ ] Build/test/deploy/rollback commands and migration procedure.
- [ ] Runbooks for outage, DB restore, cert renewal, deploy rollback, third-party failure.
- [ ] Incident contacts and escalation path current.
- [ ] CMS editor guide: roles, publishing, content model, image/SEO guidance.
- [ ] Known issues, technical debt, licenses, and third-party dependencies listed.

## Operations verified
- [ ] Backup restore drill passed on: ____ (date).
- [ ] Deploy rollback rehearsed or verified on staging.
- [ ] Uptime/synthetic monitors, error alerts, and cert/domain expiry alerts route to an active owner.
- [ ] Logs/metrics/cost dashboards accessible; retention settings confirmed.

## Support agreement
- [ ] Support hours, severity matrix, response/resolution targets, and escalation channel.
- [ ] Warranty scope vs maintenance retainer and request intake process.
- [ ] Maintenance calendar: patch cadence, restore tests, access review, content review, renewals.
- [ ] Post-launch review scheduled (2–4 weeks).

## Sign-off
- [ ] Client walkthrough completed; recording/docs link shared.
- [ ] Acceptance signed by client and delivery owner; date/version recorded.
