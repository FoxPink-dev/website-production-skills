# Architecture Decision Record template

Store one file per material decision, for example `docs/adr/0007-database-choice.md`. Keep it short and immutable after acceptance; supersede with a new ADR instead of rewriting history.

```markdown
# ADR-0007: <short decision title>
- Status: proposed | accepted | superseded by ADR-XXXX
- Date:
- Owners:
- Related requirements:

## Context
What forces are at play: traffic, team skills, budget, deadlines, existing systems, compliance, risks?

## Options considered
| Option | Pros | Cons | Fit to constraints |
|--------|------|------|--------------------|
| A | | | |
| B | | | |

## Decision
State the chosen option in one or two sentences.

## Consequences
- Positive:
- Negative / trade-offs accepted:
- Follow-up work and owner:
- Revisit trigger (metric, date, event):

## Verification
How will we confirm the decision behaves as expected after implementation?
```

Before accepting an ADR: confirm the requirements it serves, name who operates it, and check the rollback or exit path.
