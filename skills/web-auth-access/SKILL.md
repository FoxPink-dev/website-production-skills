---
name: web-auth-access
description: Use when implementing login, sessions, OAuth, MFA, roles, multi-tenancy, or auditing access control. Skip for general OWASP hardening, privacy mapping, or UI-only work.
license: MIT
---

# Authentication and Access Control

Implement identity and authorization with proven primitives, least privilege, and explicit object-level and tenant checks.

For a fix spanning two or more files, write a short `TASK.md` (goal, scope, acceptance check, stop conditions) before editing and update it at handoff.

## Workflow

1. Map actors, protected assets, and actions. Build an authorization matrix (role × resource × action × conditions) including admin, support, and service accounts. Default to deny.
2. Choose authentication using proven libraries or managed identity providers; do not invent cryptography or token formats.
   - Passwords: strong hashing provided by the framework, breach-aware policy, optional MFA, rate-limited attempts, secure reset flow.
   - OAuth/OIDC: authorization code + PKCE, validate `state` and redirect URI allowlist, validate issuer/audience/expiry, never use implicit flow.
   - MFA for admin and sensitive operations; recovery codes handled securely.
3. Secure sessions: HttpOnly, Secure, SameSite cookies; rotate session/token on login and privilege change; enforce idle and absolute expiry; support server-side revocation and logout-all. Store tokens safely, never in URLs or logs.
4. Prevent request forgery and cross-origin abuse: CSRF tokens or strict same-site plus origin checks for cookie-authenticated writes; CORS allowlist for browser APIs; validate content type.
5. Enforce authorization: central policy helper or middleware plus object-level checks in queries. UI hiding is not security. Test IDOR and tenant escape explicitly. Log privileged actions with actor, target, time, and outcome.
6. Defend abuse paths: per-account and per-IP rate limits/backoff, enumeration-resistant login/recovery messages, safe account unlock, bot protection proportional to risk, and alerts on spikes.
7. Verify with negative tests: wrong/expired/replayed tokens, password reset reuse, session fixation, role escalation, cross-tenant access, CSRF, logout invalidation, and MFA bypass attempts.

## Output, Handoff, and Stop

- **Output:** authentication and authorization matrix, session and token policy, OAuth/MFA configuration, negative-test evidence, and audit events.
- **Handoff:** verified access control to `web-backend-api`, `web-application-security`, `web-qc-testing`, and `web-release-gates`.
- **Stop:** a cross-tenant, object-level, or privilege-escalation test fails, auth flows lack an owner, or privileged accounts lack MFA, revocation, or session-expiry controls.

## Example

A booking portal has roles `customer`, `receptionist`, `clinician`, `admin`. Receptionists can view bookings for their clinic only. Every booking query includes `clinic_id = session.clinicId`; updating a booking requires both clinic match and permission. Admin MFA is required, and password reset links are single-use, short-lived, and invalidated after use.

## Verification

- [ ] Authorization matrix covers every role, resource, action, and tenant rule.
- [ ] Negative tests prove no cross-user or cross-tenant access.
- [ ] Passwords, OAuth flows, and MFA use vetted primitives.
- [ ] Session cookies/flags, rotation, expiry, and revocation verified.
- [ ] CSRF/CORS protections tested for state-changing requests.
- [ ] Login/reset/OTP endpoints rate-limited and non-enumerating.
- [ ] Privileged actions are audit-logged without secrets.

## Anti-patterns

- Checking a role name in the UI but not on the server.
- JWTs with long lifetimes and no revocation strategy.
- Tokens or sensitive data in localStorage when HttpOnly cookies are feasible.
- Revealing "email not found" on login or reset.
- Home-grown password hashing or JWT signing code.

Use [authorization matrix template](references/authorization-matrix.md) during design and testing.
