# Reviewing Agent-Written Changes

Review a change by what it does and what evidence supports it, not by how confident the summary sounds. Apply this before accepting work from a subagent, another agent, or an automated coding workflow, and proportionally to risk.

## When to use

- Any agent-written change before merge, gate sign-off, or release.
- A delegated worker returns a result, patch, or pull request.
- A change touches shared contracts, data, auth, security, privacy, infrastructure, or dependencies.
- For a tiny low-risk fix, use a lightweight pass of the same checks; never skip verification because the diff is small.

## Review packet

Ask for this before deep review; if missing, request it instead of guessing:

- Task packet or acceptance criteria, plus any updated scope or risk acceptance.
- Base and head commit, diff summary, and list of changed paths.
- Checks run with exact commands and observed output; screenshots or artifacts for visible UI.
- Known gaps, unrun checks, new dependencies, migrations, feature flags, and rollback notes.
- Approvals already required from the project policy or task packet.

Verify the diff is against the expected commits and contains no unrelated or unexplained generated files.

## Review depth by risk

| Risk | Typical changes | Minimum review |
|------|-----------------|----------------|
| Low | Docs, static copy, isolated style values, additive tests, small non-behavioral refactors | Automated checks plus one reviewer who scans the diff and evidence |
| Medium | App logic, UI behavior and state, API contract, queries, background jobs, non-production config, new tests for behavior | Peer reviewer reads the diff, runs targeted checks, checks edge and error paths |
| High | Authentication or authorization, payments, personal or health data, crypto, audit logging, migrations, backups, infrastructure/IAM, deploy config, security headers, dependency additions or upgrades, deletions | Accountable human owner plus relevant security, privacy, or data reviewer; negative tests, rollback plan, and explicit recorded approval |

The repository, client, or regulator may require stricter review; follow the stricter rule. A green pipeline never replaces human approval for high-risk changes.

## Diff and correctness checks

- **Scope**: every changed file is needed for the task; unrelated cleanup is split out or explicitly approved. No debug output, dead code, commented-out checks, or secrets.
- **Contracts**: API shapes, schema, events, cache keys, design tokens, copy keys, and types change together with their consumers and tests.
- **Behavior and edge cases**: empty, loading, error, and permission states; validation on the server; timeouts, retries, idempotency, concurrency, and transaction boundaries where relevant.
- **Security and privacy**: server-side authorization and object ownership checks, output encoding, CSRF and abuse controls, least privilege, safe logging, no personal data leak, secret handling, and justified dependencies pinned to trusted sources.
- **Data safety**: migration forward and backward path, backup, lock or timeout risk, data backfill validation, and rollback or feature-flag plan.
- **Tests**: meaningful assertions for the changed behavior and negative cases; no skipped, weakened, or deleted tests without recorded approval; existing coverage still applies.
- **Maintainability**: simplest change that meets acceptance criteria, consistent patterns, clear errors, and updated docs or changelog when behavior or operations change.
- **UI evidence**: responsive states, keyboard and focus order, contrast, and error/empty states verified with sanitized screenshots or test evidence.

## Evidence checks

- Read the actual commands and output; do not rely on a summary that says tests pass.
- Rerun critical checks against the exact commit under review, ideally in a clean environment or CI.
- Confirm failed or skipped checks are disclosed, explained, and accepted by the right owner.
- Check that evidence is current, reproducible, sanitized of secrets and personal data, and attached to the review or gate record.
- If verification is unavailable, record what remains unverified, the residual risk, and who accepts it before approval.

## Verdict and follow-up

Choose one outcome and record it with reasons and owner:

- **Approve**: acceptance criteria are met, evidence is verified, and required human approvals exist.
- **Request changes**: list blocking findings by file and behavior, plus the checks required after the fix. Do not approve conditionally without an owner and deadline.
- **Block**: safety, security, data loss, missing rollback, or unresolved ownership prevents acceptance.

Record the review in the PR, task packet, or gate record. Convert non-blocking findings into owned follow-up tasks, not vague comments. If the same failure repeats across review rounds, pause and escalate to the task owner instead of looping.

## Anti-patterns

- Approving from an agent's "all tests pass" message without reading the diff and command output.
- Rubber-stamping a large refactor mixed into a small bug fix.
- Accepting snapshot updates, coverage drops, or skipped tests without scrutiny.
- Treating CI as approval for production, auth, payment, or data changes.
- Reviewing only style while ignoring authorization, privacy, rollback, or migration risk.
- Letting the author approve their own high-risk change without an accountable reviewer.
