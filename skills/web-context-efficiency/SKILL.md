---
name: web-context-efficiency
description: Use when a website task spans many files or long sessions and needs less token waste, re-reading, and context drift. Skip for a single short prompt that fits in one context window.
license: MIT
---

# Context-Efficient Website Delivery

Keep work focused and token-efficient without cutting corners on correctness, evidence, or critical communication.

## Workflow

1. Write a tiny task contract before starting: goal, in-scope paths/services, acceptance checks, constraints, and stop condition. For delegated or multi-step work, use the task packet and agent operating rules in `web-orchestrator`; for long sessions, keep the short repo memory record. If the request is ambiguous, ask one focused question instead of scanning widely.
2. Locate before reading: use search for symbols, routes, error strings, and config keys; read only relevant files/ranges. Prefer scripts and structured queries over dumping large files.
3. Load only current-phase skills and reference files. Do not copy entire skill instructions into comments, commits, or chat; cite the decision or checklist result instead.
4. Plan in a few bullets, then make small coherent edits. Batch independent searches/reads. Reuse existing tokens, components, scripts, and documents rather than regenerating parallel versions.
5. Keep a compact working state at milestones: goal, decisions, changed paths, checks run, open risks, next action (about 5 lines). Drop superseded plans from active context.
6. Write concise outputs that preserve what matters: exact error messages, commands run, acceptance criteria, code, file paths, and unresolved risks. Remove filler, repetition, and restating the request.
7. Verify with real commands/tests before claiming success. When context feels stale after long work, re-read only the changed diff and latest evidence rather than the whole repository.
8. Hand off with: what changed, how it was verified, known gaps, and rollback/next step.

## Rules

- Never omit security warnings, required approvals, failing tests, or residual risk to save tokens.
- Never summarize away exact identifiers, line numbers, commands, or error text needed for action.
- Do not guess file contents; read the needed portion or search for it.
- Prefer deleting stale plan steps over keeping contradictory context alive.
- Keep skill descriptions and outputs lean, but keep code/comments clear and complete.

## Output, Handoff, and Stop

- **Output:** compact context brief, decision log, artifact map, and explicit list of stale context to discard.
- **Handoff:** the shortest sufficient brief to the active phase skill or `web-orchestrator`.
- **Stop:** the answer depends on unread source or current state, a summary would drop a material risk or approval, or the budget cannot fit without a targeted reference.

## Example

Instead of reading every file in a booking app to fix a date bug, search for the date formatter and timezone config, read those ranges plus the failing test, make the smallest edit, run the targeted test and typecheck, then report: changed 2 files, tests passed, remaining DST edge case with ticket reference.

## Verification

- [ ] Task contract and acceptance checks were stated.
- [ ] Only relevant files/skills/references were loaded; no broad blind scans.
- [ ] Milestone summary lists decisions, changed paths, checks, and open risks.
- [ ] Final message contains evidence and exact paths, not vague "done".
- [ ] Critical details (security, failures, migrations, approvals) were not compressed away.
- [ ] Stale or duplicate context was pruned before continuing.

## Anti-patterns

- Pasting whole repository files or entire references into the conversation.
- Loading every skill at the start "in case it helps".
- Compressing away error details or acceptance criteria.
- Repeating the same failed approach without checking the latest evidence.
- Keeping a long, contradictory plan alive after requirements change.

Use [token budget guide](references/token-budget.md) to size reading and outputs. For delegation, tool safety, approvals, and evidence, pair with `web-orchestrator`'s task packet, agent operating rules, and repo memory; use change review before accepting agent-written work.
