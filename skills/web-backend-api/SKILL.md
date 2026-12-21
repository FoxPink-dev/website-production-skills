---
name: web-backend-api
description: Use when designing or implementing website APIs, server logic, validation, integrations, jobs, caching, or backend reliability. Skip for database schema design, pure frontend work, or infrastructure provisioning.
license: MIT
---

# Backend and API Engineering

Ship server behavior that is predictable under invalid input, retries, concurrency, and partial failures.

## Workflow

1. Define the API contract before implementation: resources, methods, status codes, request/response schemas, error shape, pagination, filtering, sorting, and idempotency rules. Keep an OpenAPI or typed schema in sync.
2. Validate at the boundary: schema validation, required fields, types, lengths, ranges, unknown fields, content types, body size limits, and normalization. Reject early with useful, non-leaky error messages.
3. Enforce authorization on every object and action, not just the route. Check ownership/tenant inside the query or policy layer; test with another user's IDs. Keep authentication in `web-auth-access`.
4. Protect data integrity:
   - Use transactions for multi-step writes; enforce invariants in the database.
   - Accept an idempotency key on retryable create/payment endpoints and return the original result on replay.
   - Handle concurrency with atomic updates, unique constraints, or version checks.
   - Use an outbox/queue for side effects (email, webhooks) that must not be lost.
5. Design for failure: explicit timeouts on every database/cache/HTTP call, bounded retries with jitter/backoff only for idempotent operations, circuit breaking for unhealthy dependencies, queues with dead-letter handling, and rate limits on public endpoints.
6. Optimize with evidence: parameterized queries, avoid N+1, select only needed columns, add indexes, and use caching with a documented invalidation/TTL strategy. Never cache private responses under a shared key.
7. Operate the service: structured logs with request ID and no secrets/PII, health/readiness endpoints, metrics, validated environment config, and graceful shutdown draining connections.
8. Write contract and integration tests covering happy path, validation errors, permission failures, idempotent replay, and dependency failure. Run migrations per `web-database-design`.

## Output, Handoff, and Stop

- **Output:** API contract, validation and error model, authorization rules, idempotency and concurrency behavior, job and cache rules, and tests.
- **Handoff:** contract and migrations to `web-frontend-engineering`, `web-auth-access`, `web-application-security`, and `web-test-automation`.
- **Stop:** an endpoint lacks an authorization rule, a payment or state-changing write is not idempotent, or a critical integration has no timeout, retry, or rollback path.

## Example

`POST /api/orders` takes an `Idempotency-Key` header. Inside one transaction: insert order with unique `(customer_id, key)`, decrement stock with a conditional update, write an outbox event. On replay, return the stored response without charging or decrementing again. `GET /api/orders?limit=20&cursor=...` returns `{ data, nextCursor }` using a stable sort key.

## Verification

- [ ] API contract matches implementation; contract tests pass.
- [ ] Invalid input returns consistent 4xx errors without internal details.
- [ ] Every endpoint has positive and negative authorization tests.
- [ ] Idempotency, concurrency, transaction, and timeout behavior tested.
- [ ] Outbound calls have timeouts/retries and failure handling.
- [ ] Queries parameterized and plans checked; no N+1 on key endpoints.
- [ ] Logs/metrics have request ID and exclude secrets/PII.

## Anti-patterns

- Relying on frontend validation for security or correctness.
- Building `200 OK` responses with `{ "error": ... }` or leaking stack traces.
- Retrying non-idempotent payment/email side effects blindly.
- Unbounded list endpoints or missing timeouts.
- Trusting a role in a token without checking object ownership.

See [API review checklist](references/api-checklist.md) before handoff, [payments and commerce](references/payments-checklist.md) when the API takes money or integrates a payment provider, [email and messaging](references/email-messaging.md) when it sends transactional mail or notifications, and [real-time and queues](references/realtime-queues.md) for live updates or background jobs.
