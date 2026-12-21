# Schema and migration review checklist

## Model and constraints
- [ ] Every entity/relationship maps to a requirement; ownership is clear.
- [ ] Primary keys, foreign keys, `NOT NULL`, unique, and check constraints enforce real invariants.
- [ ] Money uses integer minor units or exact decimal; currency is explicit.
- [ ] Timestamps are UTC/timezone-aware; soft-delete and audit rules are defined.
- [ ] Enumerations are constrained (check/lookup table) and safe to extend.

## Queries and indexes
- [ ] Top queries and expected volumes/filters are listed.
- [ ] Each index supports a known query; composite column order matches filter/order.
- [ ] No redundant indexes; write overhead considered.
- [ ] Foreign key columns used in joins are indexed when needed.
- [ ] Pagination is keyset/cursor with deterministic tie-breaker; max page size enforced.
- [ ] Heavy reports use read model/materialized view or offline replica.

## Concurrency and integrity
- [ ] Multi-step writes are transactionally safe at the required isolation.
- [ ] Race conditions on inventory, balances, coupon usage, or seats are handled.
- [ ] Idempotency keys have a unique constraint where retries are possible.
- [ ] Background jobs/events survive crashes (outbox/queue), with retry limits.

## Migration plan
- [ ] Backward compatibility during rolling deploy is checked.
- [ ] Backfills are batched and resumable; progress measured.
- [ ] Locking/timeouts estimated on production-like data.
- [ ] Rollback or forward-fix and data backup are documented.
- [ ] Privacy retention/deletion and least-privilege access are included.

## Evidence
- [ ] Query plan for critical queries reviewed.
- [ ] Migration + rollback rehearsed on staging.
- [ ] Restore from backup verified recently.
