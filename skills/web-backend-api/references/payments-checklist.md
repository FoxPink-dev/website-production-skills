# Payments and Commerce Checklist

Use when a website takes money, manages subscriptions, or integrates a payment provider. Combine with `web-backend-api`, `web-auth-access`, `web-database-design`, `web-application-security`, and `web-privacy-compliance`.

## Scope and provider

- [ ] Payment methods and currencies are agreed (cards, wallets, bank transfer, invoice), with the provider chosen for supported countries.
- [ ] PCI scope is minimized: use hosted fields or redirect checkout so card data never touches your servers; SAQ A or A-EP is documented.
- [ ] Provider sandbox, test cards, 3DS challenge, decline, and webhook events are available before coding.
- [ ] Fees, refunds, chargebacks, tax, and payout timing are understood by the business owner.

## Checkout flow

- [ ] Price, currency, discount, and tax are computed and validated on the server; the client never sets the amount.
- [ ] The order is created server-side before payment, with a unique idempotency key per attempt.
- [ ] Double-submit is prevented in the UI and by a server-side idempotency constraint.
- [ ] Allowed redirect URLs are allowlisted; the return page confirms via the provider, never via query parameters alone.
- [ ] Decline, timeout, abandoned, and retry paths keep the cart intact and explain the next step.
- [ ] Receipt and confirmation are sent only after the provider confirms success.

## Webhooks and state

- [ ] Webhook signatures are verified with the provider secret; replay and timestamp tolerance are enforced.
- [ ] Webhook events are stored with a unique provider event id and processed idempotently.
- [ ] The order state machine is explicit (`pending`, `paid`, `fulfilled`, `refunded`, `failed`) and only moves forward through allowed transitions.
- [ ] Out-of-order and duplicate events are handled; a late event cannot resurrect a refunded order.
- [ ] A reconciliation job compares provider ledger, orders, and ledger entries daily and flags mismatches.
- [ ] Manual capture, partial refunds, and chargebacks have an owner and a procedure.

## Money and data

- [ ] Amounts are integers in minor units with an explicit currency; no floats.
- [ ] Ledger entries are append-only; balances are derived and auditable.
- [ ] Tax, invoice, and receipt records meet the jurisdiction's requirements (with accounting review).
- [ ] Card data, CVC, and full provider payloads are never logged or stored; logs are redacted.
- [ ] Customer and payment data follow the privacy inventory, retention schedule, and DSAR process.
- [ ] Refunds and credits require authorization and leave an audit trail.

## Security and operations

- [ ] Provider API keys and webhook secrets live in the secret manager, are environment-scoped, and are rotated on a schedule.
- [ ] The checkout page and payment endpoints are rate-limited and monitored for abuse.
- [ ] Authorization prevents paying for, refunding, or viewing another user's order (IDOR tests included).
- [ ] Fraud controls are configured (provider rules, velocity limits, allow/deny lists) and reviewed.
- [ ] Alerts cover payment error rate, webhook failures, reconciliation mismatches, and checkout latency.
- [ ] A payment incident runbook exists: disable checkout, contact provider, communicate, reconcile, refund.

## Testing

- [ ] Unit tests cover rounding, tax, discounts, and state transitions.
- [ ] Integration tests use the provider sandbox for success, decline, 3DS, timeout, and duplicate webhook.
- [ ] Concurrency tests prove a limited stock item cannot be sold twice.
- [ ] A low-value real transaction is run in production before wide release.
- [ ] Refund, partial refund, and chargeback paths are tested end to end.

## Release gate evidence

- [ ] Sandbox E2E results, reconciliation output, security review, privacy review, and rollback plan are attached.
- [ ] Feature flag and kill switch are tested; the on-call owner is named.
- [ ] Support and finance know how to find an order and issue a refund.

## Red flags

- Amounts trusted from the browser.
- Card data in logs, analytics, or your database.
- Webhook handler without signature verification.
- Order marked paid because the user returned to the success page.
- No reconciliation between provider and database.
- Refunds done by editing the database manually.
