# Executing Plans with Subagents

Use when a delivery plan has tasks that can run independently and the environment offers subagents, parallel workers, or separate sessions. For small coupled work, execute inline; do not delegate to look busy.

## Dispatch model

- One fresh worker per task. A worker starts with no inherited chat history.
- Construct the worker context deliberately: goal, task packet, source-of-truth paths, writable scope, read-only inputs, allowed tools, acceptance command, constraints, and return format.
- Never forward the whole transcript. Summarize decisions and link artifacts.
- Keep integration ownership with the lead. Workers do not merge their own work into shared areas.

## Per-task loop

1. Pick the next task from the plan that has no unfinished dependency.
2. Dispatch one worker with a complete packet and one writer per shared path.
3. Review the returned work yourself against the spec and the quality bar:
   - Spec: every acceptance criterion met, no scope creep, no unrelated edits.
   - Quality: tests and checks actually ran, error and edge cases handled, no weakened or skipped checks, no secrets, readable diff.
4. Accept, request a focused fix from the same worker, or reassign. Do not accept on the worker's summary alone.
5. Integrate small and verify at the integration level (build, targeted tests, contract checks).
6. Update the progress record: done, next, risks, rulings.

## Final review

After all tasks: review the whole branch diff for consistency, duplicated work, contract drift, leftover debug code, and documentation gaps. Run the full gate checks once on the integrated result. A per-task pass does not prove the integrated system works.

## Rulings, not stalls

Decide within the packet instead of stopping for every question. Record each ruling as: what was decided, why, and what it costs if wrong. A wrong ruling is visible rework; a stalled session costs everything.

Only these stop the work and go back to the owner:

- An irreversible or destructive action.
- A security-sensitive action or a suspected exposed secret.
- A side effect outside the workspace that normally needs consent (merge, push to a shared branch, publish, deploy, external message, spend).
- A plan so broken that every path forward is a guess, or a conflict between the user, the packet, repository policy, and safety rules.

## Isolation and ownership

- One writer per shared file, service, or data store. Parallel workers get disjoint paths or separate worktrees/branches.
- Resolve shared contracts (API shape, schema, tokens, event names, copy keys) before parallel implementation starts.
- Workers that only read or investigate can run in parallel more freely than writers.
- Limit fan-out and depth to what the tool and budget support; nested delegation needs explicit scope.

## Failure handling

- Read the exact error, make one evidence-based adjustment, and escalate if it repeats.
- A worker that returns blocked is a valid result; record the blocker and owner instead of retrying blindly.
- Never let a worker disable tests, bypass hooks, force-push shared branches, or weaken a check to produce a pass.

## Anti-patterns

- Sending "fix the app" with no scope, acceptance check, or stop conditions.
- Accepting a worker's "all done" without reading the diff and command output.
- Spawning many writers on overlapping files and merging the chaos later.
- Using subagents for tightly coupled edits or an unresolved design decision.
- Re-dispatching the same failed instruction unchanged.
