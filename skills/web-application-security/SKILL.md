---
name: web-application-security
description: Use when threat modeling, security-reviewing, or hardening a website against OWASP risks, secrets, headers, uploads, and dependencies. Skip for login or role implementation only (use web-auth-access).
license: MIT
---

# Web Application Security

Reduce realistic attack paths with secure defaults, threat modeling, and evidence-based verification. Test only systems you are authorized to test.

## Workflow

1. Scope and model threats: list entry points, data assets (accounts, payments, personal data, admin functions), trust boundaries, and attacker goals. A lightweight STRIDE pass is enough for most websites.
2. Establish secure foundations:
   - Minimal dependencies with lockfiles and automated vulnerability alerts; remove unused packages.
   - Secrets in a secret manager or encrypted env store, never in source, client bundles, logs, or build artifacts. Rotate exposed secrets immediately.
   - Security headers: HTTPS with HSTS, Content-Security-Policy tailored to the app, `X-Content-Type-Options: nosniff`, frame ancestors/frame options, Referrer-Policy, strict CORS.
3. Review input and output:
   - Server-side schema validation and allowlists.
   - Parameterized queries/ORM binding; never string-built SQL.
   - Context-aware output encoding; sanitize rich HTML with a vetted allowlist library.
   - File uploads: size/type limits, validate by content, random storage names, store outside webroot or in object storage, serve safely, scan public uploads where risk warrants.
   - URL fetching: allowlist schemes/hosts, block private/link-local/metadata IPs, limit redirects and response size to prevent SSRF.
4. Review business logic and integrations: object-level authz, replay protection, race conditions, coupon/refund abuse, webhook signature verification with timestamp/replay checks, rate limits on expensive or sensitive endpoints, anti-enumeration.
5. Verify with appropriate methods: dependency/secret scans, SAST, manual tests for OWASP Top 10 and access control, authenticated DAST on staging, and security regression tests. Do not run destructive scans or exploitation against production without written approval and a scope.
6. Record each finding with severity, location, evidence, impact, minimal fix, owner, and retest status. Blocker/high findings stop release unless formally accepted by the risk owner.
7. Handle incidents: contain, rotate credentials, preserve evidence, patch, add regression test, and document lessons. Use `web-observability-incident` for response flow.

## Output, Handoff, and Stop

- **Output:** threat model and prioritized findings with evidence, severity, fix, retest result, and residual risk.
- **Handoff:** verified fixes and residual risk to `web-auth-access`, `web-backend-api`, `web-devops-deployment`, and `web-release-gates`.
- **Stop:** a high or critical finding remains open on a sensitive flow, fixes lack an owner or retest, or evidence suggests active compromise; escalate to incident response.

## Example

An image preview endpoint accepts `?url=` and fetches it server-side. Fix: allow only `https`, resolve DNS and reject private/link-local/metadata ranges, re-check after redirects, cap redirects/size/timeout, and return a generic error. Add a test using an internal host that must be rejected. Apply CSP in report-only first, then enforce after checking violations.

## Verification

- [ ] Threat model covers assets, entry points, trust boundaries, and abuse cases.
- [ ] No secrets in repo, client bundle, logs, or error responses.
- [ ] Authz negative tests and injection/XSS/CSRF/SSRF checks pass.
- [ ] Uploads, webhooks, and URL fetching have explicit controls and tests.
- [ ] Security headers/CORS/CSP reviewed for the application.
- [ ] Dependency and secret scans clean or accepted with owner/date.
- [ ] Findings include evidence, fix, and retest result.

## Anti-patterns

- Relying only on a scanner or on obscurity.
- Disabling TLS verification, CSP, or authz checks to make tests pass.
- Storing tokens in logs or returning stack traces to clients.
- Testing production aggressively without written authorization.

## Red flags

- A finding without severity, evidence, owner, and retest result.
- "Low risk" used to close an authz or injection issue without proof.
- Scanner output presented as a security review.
- Secrets in logs, URLs, or client bundles dismissed as acceptable.

Use [threat and OWASP checklist](references/threat-checklist.md) during reviews.
