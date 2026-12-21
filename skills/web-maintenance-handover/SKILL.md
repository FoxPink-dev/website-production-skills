---
name: web-maintenance-handover
description: Use when handing over a finished website, planning maintenance, dependency updates, runbooks, backups, or post-launch support. Skip for active incident response or first-time architecture design.
license: MIT
---

# Website Handover and Maintenance

Transfer a finished site with clear ownership, documentation, and a maintenance rhythm so it stays secure and useful after launch.

## Workflow

1. Inventory assets and ownership: source repository, hosting/CDN, domain/DNS, TLS certificates, database/storage, CMS/admin roles, third-party services, analytics, email/SMS, payment accounts, and billing. Record account owner, renewal date, and recovery contacts.
2. Transfer credentials securely through a password manager or invitation flow. Never send passwords in chat/email. Remove contractor/test accounts after handover.
3. Write or update documentation:
   - Architecture and data flow, environment setup, env var list (no secret values), build/test/deploy/rollback commands.
   - Operations runbook for common failures and incident contacts.
   - CMS editor guide, content publishing workflow, and image/SEO guidelines.
   - Known issues, technical debt, license inventory, and third-party limits/quotas.
4. Define support terms: support hours, severity definitions, response/resolution targets, escalation path, warranty scope vs paid maintenance, and how requests/incidents are submitted.
5. Test operational readiness: backup restore drill, deploy rollback, certificate/domain expiry alerts, monitoring and alert routing to the new owner, and access review.
6. Establish maintenance calendar: dependency/security patches, runtime/CMS updates, backup restore tests, log/metrics/cost review, accessibility/SEO/performance spot checks, content review, and renewal dates for domains/certs/services.
7. Run knowledge transfer: walkthrough of architecture and release process, shadow a deploy/rollback, record a session, and get written client acceptance.
8. Keep a prioritized backlog/roadmap with owners; schedule a post-launch review at 2–4 weeks using analytics and incidents.

## Output, Handoff, and Stop

- **Output:** asset and account inventory, runbooks, backup-restore proof, SLA and support terms, maintenance calendar, and training record.
- **Handoff:** accepted support model to `web-observability-incident`, `web-devops-deployment`, and the client support owner.
- **Stop:** domain, certificate, or critical account ownership is unresolved; a restore drill fails; or the support owner or security contact is missing.

## Example

Handover for a clinic site includes: repo and hosting access transferred, domain auto-renew and cert alert assigned to the clinic, admin training for receptionists, a deployment runbook, a tested database restore, support SLA, quarterly dependency update window, and a checklist of known issues (for example, SMS provider rate limits).

## Verification

- [ ] Asset/account inventory with owners and renewal dates is complete.
- [ ] Access transferred securely; stale/contractor accounts removed.
- [ ] Docs cover architecture, env vars, deploy, rollback, incident, and CMS editing.
- [ ] Backup restore, rollback, and expiry alerts verified post-handover.
- [ ] Support/SLA terms and escalation contacts accepted in writing.
- [ ] Maintenance calendar and backlog have owners and dates.
- [ ] Client knowledge transfer completed and signed off.

## Anti-patterns

- "Here are the admin credentials" with no docs or ownership record.
- Domain/certificate registered to a former agency or personal account.
- Backups enabled but never restored.
- No update cadence until a vulnerability appears.
- Closing handover with unresolved blocker bugs or missing accounts.

Use [handover checklist](references/handover-checklist.md) as the acceptance record.
