# Context and output budget guide

Sizes are targets, not hard limits; expand only when risk requires it.

| Task type | Typical discovery | Target final artifact | Must preserve |
|-----------|-------------------|-----------------------|---------------|
| Small bug fix | Search symbol/route, read 1–3 focused ranges + test | 5–10 lines: cause, change, test evidence, risk | Repro steps, failing test, exact failure |
| Single feature | Plan + 3–6 relevant files/contracts | 10–20 lines + code diff/paths | Acceptance criteria, API contract, migrations, tests |
| New page/template | IA/page states + design tokens + existing component patterns | Summary + files changed + checks | States, responsive/a11y/SEO notes, metadata |
| Audit/review | Scope + checklists + targeted evidence | Findings ordered by severity | Evidence, file:line, impact, fix, unverified areas |
| Release/incident | Current status, logs/metrics, recent changes | Timeline, mitigation, verification, follow-ups | Exact times, decisions, current impact, owners |

## Reading strategy
1. Search by exact symbol, route, error message, or config key.
2. Read surrounding ranges, not whole generated/lock/vendor files.
3. Reuse saved artifacts (audit reports, test output, logs) instead of re-deriving.
4. For long sessions, re-read the diff and latest test output before the next change.

## Compression rules
- Keep: commands, file paths, identifiers, error text, risk, acceptance criteria, unresolved questions.
- Cut: greetings, filler, duplicated explanations, full tool output when a summary + link is enough, restating skill instructions.
- Never compress: security warnings, legal/consent caveats, failing checks, migration/rollback steps.

## Red flags
- Reading more than ~10 files before a plan exists.
- Pasting a >200-line file to ask one question about a function.
- Restating a 1,000-token reference in the final answer instead of linking it and listing checked items.
- "Tests pass" with no command or result shown.
