# Real-Time Features and Background Queues

Use when a website needs live updates (chat, notifications, booking status, dashboards), durable background jobs (email, payments, exports, reminders), or both. Pair with `web-backend-api` for contracts and `web-observability-incident` for monitoring.

## Choose the transport

| Need | Option | Notes |
|------|--------|-------|
| One-way live updates | Server-Sent Events | Simple, auto-reconnect, works through most proxies |
| Bidirectional low latency | WebSocket | Needs heartbeats, auth on connect, scaling strategy |
| Occasional updates | Polling with backoff | Simplest and often enough |
| Third-party updates | Webhooks | Verify signatures, dedupe, respond fast |

Decide who needs the update, how fresh it must be, and what happens when the connection drops. A booking confirmation does not need WebSockets; a live queue status might.

## Connection design

- Authenticate the connection (cookie or short-lived ticket), authorize the channel, and never trust client-sent user ids.
- Per-tenant channels: verify membership on subscribe and on every server-side publish.
- Heartbeat and idle timeout; reconnect with exponential backoff and jitter.
- Resume from a cursor or event id so clients do not miss messages.
- Cap payload size, rate-limit messages, and validate shape.
- Scale with a shared broker (Redis pub/sub, Postgres notify, or a managed service); sticky sessions alone do not scale.
- Handle slow consumers: bounded queue per connection, drop or disconnect rather than exhausting memory.

## Background jobs

- Jobs are written in the same transaction as the business change (outbox pattern) so a crash cannot lose them.
- Workers are idempotent: the same job may run twice. Key side effects (email, charge) with an idempotency key.
- Classify failures: transient (timeout, 5xx, rate limit) retry with bounded exponential backoff and jitter; permanent (invalid data) dead-letter immediately.
- Dead-letter queue with an alert and a manual replay path.
- Visibility timeout longer than the slowest expected job; heartbeats for long jobs.
- Schedule with a single owner to avoid duplicate crons across instances.
- Poison messages are quarantined, not retried forever.
- Store job status for the user: queued, running, done, failed with a safe message.

## Data consistency

- Prefer at-least-once delivery plus idempotent consumers over exactly-once claims.
- Ordering is per key, not global; state the guarantee.
- Consumers update state through the same invariants as the API (transactions, constraints).
- Reconcile periodically: compare queue outcomes with the database source of truth.

## Security and privacy

- Never broadcast one tenant's data to another; test with two accounts.
- Do not put secrets or personal data in event payloads when a reference id is enough.
- Log connection ids and event types, not full message contents.
- Rate-limit and cap connections per user; disconnect abusive clients.
- Webhook receivers verify signatures, enforce timestamp tolerance, and dedupe by event id.

## Observability

- Metrics: active connections, reconnect rate, message latency, queue depth, job success/failure, dead-letter count, oldest job age.
- Alerts on growing queue depth, oldest job age, dead-letter spikes, and connection drops.
- Trace a job or message end to end with a correlation id.

## Testing

- Reconnect and resume without lost or duplicated messages.
- Two tenants cannot see each other's events.
- Job retry, dead-letter, and replay.
- Slow consumer does not crash the server.
- Load test connections and queue throughput at expected peak.

## Verification

- [ ] Transport choice matches freshness and direction needs.
- [ ] Connections and channels are authenticated and tenant-scoped.
- [ ] Jobs are enqueued transactionally, idempotent, retried with limits, and dead-lettered with alerting.
- [ ] Reconnect/resume works and is tested.
- [ ] Observability covers connections, queues, and failures.
- [ ] Two-tenant isolation test passes.

## Anti-patterns

- Sending a job inside the HTTP request with no retry or outbox.
- Broadcasting to all connected clients and filtering on the client.
- Assuming exactly-once delivery.
- Retrying a poison message forever.
- Unbounded per-connection buffers.
- WebSocket auth by a user id in the first message without verification.
