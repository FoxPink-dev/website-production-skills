# Feature Flags and Progressive Delivery

Use when releasing risky changes, gating incomplete features, or running experiments and canaries. Pair with `web-release-gates` for the go/no-go record and `web-observability-incident` for monitoring.

## Flag types

| Type | Lifetime | Example |
|------|----------|---------|
| Release flag | Days | Hide an unfinished checkout change |
| Kill switch | Permanent | Disable payments or a provider |
| Experiment flag | Weeks | A/B test of a new CTA |
| Permission/entitlement | Long-lived | Beta access or paid plan features |
| Ops toggle | Permanent | Degrade gracefully under load |

Name the type and owner in the flag's description. Remove release flags after rollout.

## Design

- Flags are evaluated server-side for anything involving money, auth, permissions, or SEO-visible content. Client-side only for cosmetic variants with a safe default.
- Define a default that is safe when the flag service is unavailable (usually off for new features, on for kill switches of last resort).
- Target by stable identifiers (user id, account, tenant), not by email or other personal data.
- Keep flags independent; avoid combinatorial states that are impossible to test.
- Document: owner, purpose, type, creation date, expiry, rollout plan, removal ticket.

## Lifecycle

1. Create with a safe default and a dashboards link.
2. Test both states in staging, including the "service down" default.
3. Roll out gradually (internal, 5%, 25%, 50%, 100%) with a hold at each step.
4. Watch guardrails: error rate, latency, conversion, payment failures, support contacts.
5. Kill switch decision is pre-agreed and can be made by on-call, not only the author.
6. Clean up: remove the flag and dead code within an agreed window; audit stale flags monthly.

## Experiment and canary use

- Assignment must be sticky and logged at exposure time.
- Never let an experiment change the price, access, or health-related behavior without review.
- Canary by cohort or region with explicit abort thresholds.
- Do not accumulate overlapping experiments on the same surface without checking interactions.

## Security and correctness

- Guard the flag management console with strong auth, MFA, audit log, and least privilege.
- A flag must not bypass authorization checks; it selects a path, not a permission.
- Log flag changes with who and when; alert on unexpected flips.
- Never put secrets or personal data in flag names or targeting rules.

## Verification

- [ ] Both states (and the service-down default) were tested.
- [ ] Targeting uses stable, non-personal identifiers.
- [ ] Rollout steps and abort thresholds are documented.
- [ ] Kill switch is testable by on-call.
- [ ] Stale flags have an owner and removal date.

## Anti-patterns

- Permanent flags nobody owns.
- Using a flag as a substitute for authorization.
- Testing only the "on" state.
- Defaulting to "on" when the flag service fails.
- Rolling out to 100% at once and calling it gradual.
