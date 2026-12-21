---
name: web-privacy-compliance
description: Use when mapping personal data, consent and cookies, retention, third parties, privacy notices, or data subject requests. Skip for security hardening or tag implementation with no data-governance question.
license: MIT
---

# Privacy and Compliance for Websites

Map and minimize personal data, implement consent and retention controls, and prepare the site for privacy review. This skill is engineering and product guidance, not legal advice; escalate legal questions to qualified counsel.

## Workflow

1. Build a data inventory: for each data field record purpose, lawful basis, source, storage location, who can access it, recipients/processors, retention period, and sensitivity. Include analytics IDs, IP addresses, support emails, payment data, and backups.
2. Minimize collection and exposure: collect only what the purpose needs; avoid sending PII to analytics/tags; mask or hash identifiers where feasible; restrict admin views/exports; never log tokens or sensitive fields.
3. Implement consent and cookies:
   - Essential cookies may be exempt where applicable; non-essential analytics/marketing tags do not load before opt-in where consent is required.
   - Offer granular choices, a persistent way to change/withdraw consent, and a consent log with timestamp/version.
   - Rejecting is as easy as accepting; no pre-ticked boxes, confusing double negatives, or cookie walls that violate applicable rules.
   - Keep a cookie/tracker table: name, provider, purpose, duration, category.
4. Prepare transparent notices: plain-language privacy policy, cookie policy, purposes, legal bases, recipients, international transfers, retention, rights, contact, and effective date. Align the notice with actual data practices.
5. Govern processors and transfers: due diligence, data processing agreements, subprocessor list, data location, security measures, breach notification terms, and safeguards for cross-border transfer.
6. Implement data-subject rights and retention: access/export, correction, deletion, objection/opt-out, and consent withdrawal workflows with identity verification. Define retention schedules and automated deletion/anonymization, including backup expiry; handle legal holds explicitly.
7. Establish governance: privacy impact assessment for high-risk processing, breach response, DSAR log, staff access review, and annual policy review. Escalate unclear legal requirements before implementation.

## Output, Handoff, and Stop

- **Output:** data inventory, lawful-basis and consent matrix, retention schedule, processor list, data-subject-request path, and notice requirements.
- **Handoff:** approved data and consent rules to `web-analytics`, `web-backend-api`, `web-devops-deployment`, and `web-application-security`.
- **Stop:** personal or sensitive data has no lawful basis or owner, consent tags fire before a choice, a regulated question needs counsel, or requests and retention cannot be fulfilled.

## Example

A booking site wants marketing analytics. The tag manager is set to load only after the visitor opts in to analytics/marketing cookies. Essential session and CSRF cookies are documented as essential. The booking form stores only necessary patient details, masks them in support logs, and has a retention job that anonymizes records after the required period. A DSAR export excludes other patients' data and requires verified identity.

## Verification

- [ ] Data inventory covers forms, analytics, cookies, payments, emails, logs, and backups.
- [ ] Non-essential tags/scripts are blocked until valid consent and consent can be withdrawn.
- [ ] Cookie table and privacy notice match observed network requests.
- [ ] Retention and deletion/anonymization jobs run and include backups.
- [ ] DSAR export/delete/correct workflows tested with identity checks.
- [ ] Processor list, access controls, and breach contact are documented.
- [ ] Legal review owner is identified for policy text and high-risk processing.

## Anti-patterns

- Cookie banner that sets analytics cookies before consent.
- "By continuing to browse you accept everything" where consent is required.
- Sending email addresses, names, or precise location to tracking tools.
- Collecting a field "just in case" with no purpose or retention.
- Copying another company's privacy policy without checking actual practices.

Use [data inventory template](references/data-inventory.md) as the working record. Run `node scripts/scan-trackers.mjs <file-or-dir>` to flag third-party tags that are not consent-gated.
