---
name: web-database-design
description: Use when designing website data models, schemas, indexes, migrations, retention, or reviewing database performance. Skip for API contract design, application caching, or infrastructure work.
license: MIT
---

# Database Design

Model data to protect correctness under concurrency and real data volume, with indexes and migrations that match actual access patterns.

## Workflow

1. Derive entities, relationships, and lifecycle from requirements. Choose relational by default for transactional sites; consider document/key-value stores only for specific access patterns, and record the decision in an ADR.
2. Define columns with precise types and constraints:
   - Money in integer minor units or exact decimal, never float.
   - Timestamps stored in UTC with timezone-aware types; explicit created/updated/deleted semantics.
   - `NOT NULL`, foreign keys, unique constraints, check constraints, and sensible defaults.
   - UUIDs or bigint IDs based on scale, indexing, and exposure needs.
3. Design indexes from real queries: filter/join/order columns, composite index column order, covering indexes only when measured. Avoid redundant indexes and unindexed foreign keys.
4. Design access patterns:
   - Keyset/cursor pagination instead of large `OFFSET`.
   - Explicit projections instead of `SELECT *`; avoid N+1 by joins/batching.
   - Full-text/trigram/vector indexes chosen deliberately for search.
   - Read models or materialized views for heavy reporting; never run unbounded analytics on the primary write path.
5. Handle concurrency and integrity: wrap multi-row writes in transactions; use atomic increments and conditional updates; choose optimistic locking/version columns where conflicts are possible; unique constraints enforce idempotency keys; use an outbox for reliable events where needed.
6. Plan migrations: additive and backward-compatible where possible, batched backfills, expand-migrate-contract for renames, lock/timeout awareness, tested rollback or forward-fix, and timing against production-sized data.
7. Plan retention, privacy, and operations: data classification, encryption, least-privilege database roles, backup schedule, tested restore, connection pooling, disk/autovacuum monitoring, and deletion/anonymization jobs.

## Output, Handoff, and Stop

- **Output:** schema, constraints, indexes, migration sequence, backup and restore plan, retention rules, and review notes.
- **Handoff:** approved schema and migrations to `web-backend-api`, `web-devops-deployment`, and `web-application-security`.
- **Stop:** money, identity, or tenant constraints are unclear; a destructive migration has no tested backup and rollback; retention or legal-hold rules are unresolved.

## Example

`orders(id bigint pk, customer_id bigint fk, status text, total_minor bigint, currency char(3), idempotency_key text, created_at timestamptz)`. Unique index on `(customer_id, idempotency_key)`; index on `(customer_id, created_at desc, id desc)` for keyset listing; `order_items` references `orders` and `products`; inventory updated with a conditional statement inside the same transaction.

## Verification

- [ ] ERD and data dictionary match requirements and privacy classification.
- [ ] Types, nullability, foreign keys, unique/check constraints exist.
- [ ] Every frequent query has a supporting index and an examined query plan.
- [ ] Pagination is bounded and stable; no N+1; transactions cover multi-step writes.
- [ ] Migration tested on production-like data with rollback/forward-fix plan.
- [ ] Backup restore tested; least-privilege roles defined; retention jobs exist.

## Anti-patterns

- Storing money or dates as unvalidated free text.
- Adding an index for every column "just in case".
- `OFFSET` pagination on large tables.
- Big-bang migrations that lock core tables during peak traffic.
- Sharing one superuser database account with the app and analytics.

Use [schema review checklist](references/schema-review.md) before approving a migration.
