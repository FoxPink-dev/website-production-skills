# API and backend review checklist

## Contract
- [ ] Resource names, methods, status codes, and response/error schema are documented.
- [ ] Error format is consistent and actionable; no stack traces, SQL, or secrets leaked.
- [ ] Pagination is cursor/keyset with bounded limit; sort order deterministic.
- [ ] Filtering/sorting inputs are allowlisted and typed.
- [ ] Versioning or backward-compatibility policy is clear for public clients.

## Security and access
- [ ] Authn/authz enforced server-side on every route and object.
- [ ] Ownership/tenant filters are part of the data query, not only UI.
- [ ] Negative tests cover other users' IDs and elevated roles.
- [ ] Rate limits exist for login, signup, reset, search, upload, and public write endpoints.
- [ ] Mass assignment is prevented by explicit field allowlists/DTOs.

## Integrity and reliability
- [ ] Multi-row writes are transactional with database invariants.
- [ ] Idempotency keys on create/payment/retryable endpoints; replay tested.
- [ ] Race conditions handled (atomic update, unique constraint, version check).
- [ ] Outbound HTTP/database/cache calls have timeouts; retries bounded with jitter.
- [ ] Side effects use outbox/queue and dead-letter handling; duplicate sends prevented.
- [ ] Graceful shutdown and health/readiness endpoints implemented.

## Performance and operations
- [ ] No N+1; key queries have indexes and reviewed plans.
- [ ] Cache keys include tenant/user where private; invalidation documented.
- [ ] Payload limits (body, upload, query complexity) enforced.
- [ ] Structured logs include request ID and exclude tokens, passwords, PII.
- [ ] Environment variables validated at startup and documented.

## Tests
- [ ] Contract tests pinned to schema; integration tests use real database/queue where practical.
- [ ] Tests cover validation, permission denial, replay, concurrency, and dependency error.
