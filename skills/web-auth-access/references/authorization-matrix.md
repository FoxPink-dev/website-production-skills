# Authorization matrix and test template

## Roles and attributes
List human roles, service accounts, and tenants/clinics/teams. Note attributes used in policies (owner, tenant, plan, status).

## Matrix

| Resource / action | Customer | Receptionist | Clinician | Admin | Service account | Conditions / notes |
|-------------------|----------|--------------|-----------|-------|-----------------|--------------------|
| View own profile | own | clinic patients? | assigned patients | any | explicit scope | |
| Update booking | own pending | clinic bookings | assigned | any | n/a | audit log |
| Refund payment | no | no | no | yes + MFA | no | dual control if high value |

## Negative test cases
- [ ] User A requests User B's object ID: denied or not found, no data leak.
- [ ] Tenant A user requests Tenant B record/report/export: denied.
- [ ] Expired, revoked, or tampered session/token: rejected.
- [ ] Password reset token reused/expired: rejected; all sessions revoked where required.
- [ ] CSRF attempt on cookie-authenticated write: rejected.
- [ ] Role changed mid-session: new permissions applied or session revoked per policy.
- [ ] OAuth login with wrong state/redirect URI/audience: rejected.
- [ ] MFA bypass via backup code replay or direct API: rejected.
- [ ] Rate limit on login, reset, OTP, invite: enforced.

## Audit events
Log: authentication success/failure (without password/token), MFA change, role/permission change, sensitive data export, impersonation start/stop, payment/refund action. Include actor, tenant, target, timestamp, request ID, outcome.
