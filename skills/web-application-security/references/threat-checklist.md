# Threat model and OWASP review checklist

## Mini threat model
- Assets: accounts, sessions, personal/payment data, admin actions, content, availability, third-party integrations.
- Entry points: forms, APIs, file upload, URL preview, webhooks, OAuth callbacks, emails, CSV import/export, admin panel.
- Trust boundaries: browser/server, tenant boundaries, public/private networks, third-party services, build/CI to production.
- For each boundary ask: can an actor read, modify, replay, or deny something they should not?

## Threat model worksheet

For each feature or change, fill one row per abuse path:

| Element | Prompt |
|---------|--------|
| Asset | What is valuable: data, money, access, availability, reputation? |
| Actor | Who wants it: anonymous internet, authenticated user, other tenant, insider, bot, compromised dependency? |
| Entry point | Where can they start: form, API, upload, preview fetch, webhook, admin, import, deep link? |
| Boundary crossed | Browser to server, server to database, tenant A to tenant B, server to third party, CI to production? |
| Abuse path | Concrete steps, e.g. user URL -> server fetch -> cloud metadata -> credentials. |
| Precondition | What must be true: authenticated, flag on, weak config? |
| Impact | Read, modify, delete, deny, impersonate, or spend money? |
| Control | Prevention, detection, and recovery: least privilege, allowlist, rate limit, audit log. |
| Evidence | Test or artifact proving the control, plus the retest result. |
| Owner | One accountable person. |

Prioritize paths that cross a boundary into credentials, personal data, money, or production access.

## OWASP-oriented checks
- [ ] **Broken access control:** object-level checks on every ID; no admin routes relying on hidden links; tenant isolation tested; CORS not wildcard with credentials.
- [ ] **Cryptographic failures:** TLS everywhere; passwords hashed with modern KDF; secrets managed; sensitive data not logged or cached publicly; cookies Secure/HttpOnly/SameSite.
- [ ] **Injection:** parameterized SQL/NoSQL; safe shell invocation (avoid or use arg arrays); contextual output encoding; no unsanitized HTML; header injection prevented.
- [ ] **Insecure design:** abuse cases for coupons, refunds, invites, rate limits, approval flows; least privilege; secure defaults.
- [ ] **Security misconfiguration:** debug off in prod; default accounts removed; directory listing off; error pages generic; CSP/HSTS/frame/type/referrer headers set; storage buckets not public by accident.
- [ ] **Vulnerable components:** dependency audit/lockfile; supported runtimes; patch owner; SBOM if required.
- [ ] **Auth failures:** login/reset rate limits; MFA for admin; session rotation/expiry/revocation; no credential stuffing exposure.
- [ ] **Integrity failures:** signed webhooks/releases; CI least privilege; artifact integrity; SRI for third-party scripts where used.
- [ ] **Logging/monitoring failures:** auth and privilege events logged; alerts for spikes; no secrets/PII in logs; audit log tamper-resistant.
- [ ] **SSRF:** URL fetch allowlist; block private/metadata ranges; redirects and DNS rebinding considered.
- [ ] **File upload:** content validation, size cap, non-executable storage, safe download headers, malware handling.
- [ ] **CSRF/XSS:** token or origin checks; framework escaping not bypassed; CSP reduces impact.

## Finding record
`ID | Severity | Location | Evidence | Impact | Fix | Owner | Retest`
