# Verification Loop

Use before claiming a change is complete, before a release gate, and after a refactor or agent-written change. Verify with the project's own pinned toolchain, not with tools you invent on the spot.

## Ground rules

- Read the repository's check definitions (package scripts, Makefile, CI config) and run those commands.
- Review a changed or unfamiliar script before running it.
- If a required tool is missing, report the prerequisite. Install only when setup is in scope and approved.
- Never point tests at shared or production data. If the config targets production, stop and report.
- Capture command, exit code, and the relevant log lines. A summary without output is not evidence.

## Ordered phases

Run in order and stop dependent phases when an earlier one fails.

1. **Build**: the configured build for the affected package. Check the exit status before reading the output.
2. **Types**: the configured type checker. Report exact errors; do not download a floating tool as a fallback.
3. **Lint**: the configured lint target; report warnings with their rule ids.
4. **Unit and integration tests**: the pinned runner, targeted first, then the full suite for the gate.
5. **End-to-end or browser tests**: against local or dedicated test resources only.
6. **Security**: dependency audit, secret scan, and the project's security checks on changed surfaces.
7. **Web quality checks**: accessibility, performance, SEO, and link checks for the affected pages.
8. **Diff review**: read the final diff for debug code, secrets, unintended files, and weakened checks.

## Stop and report rules

- Build fails: stop, report the cause, and fix within scope before rerunning dependents.
- Tests fail because the baseline was already broken: report the baseline failure separately from your change.
- A check cannot run: state exactly what is unverified, why, the residual risk, and who accepts it.
- A flaky test: quarantine with an owner and ticket; do not retry until green and call it fixed.
- A required check points at production: stop and report instead of running it.

## No-cheat rules

- Do not delete, skip, or weaken a test to pass.
- Do not lower coverage thresholds, disable lint rules, or bypass hooks without recorded owner approval.
- Do not rewrite acceptance criteria after the fact to match the result.
- Do not claim done from a green subset when the gate requires the full set.

## Report format

```text
Verification for <change>
- Build: <command> -> <pass/fail> <exact error if any>
- Types: <command> -> <pass/fail>
- Lint: <command> -> <pass/fail>
- Tests: <command> -> <x passed, y failed> <failed names>
- Security: <command> -> <pass/fail>
- Web checks: <a11y/perf/SEO/link results>
- Unverified: <checks not run, why, risk owner>
```

## Anti-patterns

- Claiming success from an earlier run on a different commit.
- Running only the happy-path test and calling the suite green.
- Ignoring a failing check because "it was already flaky".
- Pasting truncated logs without the exit status.
- Re-running the same failing command without a change.
