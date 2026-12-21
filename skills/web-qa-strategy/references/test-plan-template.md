# Test plan template

```markdown
# Test plan: <release/project> — v1
Owner / reviewers / date:
Scope in / out:

## Risk matrix
| Area / journey | Impact (1-5) | Likelihood (1-5) | Score | Test depth | Owner |
|----------------|--------------|------------------|-------|------------|-------|

## Test levels and coverage
| Level | What is covered | Tooling / method | Owner | When (PR/staging/pre-release) |
|-------|-----------------|------------------|-------|-------------------------------|

## Environments and data
- Environment URLs / versions:
- Test accounts per role:
- Seed/synthetic data plan:
- Third-party sandboxes and mock strategy:
- Cleanup and reset procedure:

## Entry criteria
- Build deployed and smoke-checked; requirements frozen; test data ready; dependencies available.

## Exit criteria
- P0/P1 journeys passed; no open blocker/high defects; accepted medium/low list with owners; regression and specialist checks complete; sign-off recorded.

## Requirement traceability
| Requirement ID | Test case / automated test | Result | Evidence |
|----------------|----------------------------|--------|----------|

## Defect severity
- Blocker: unusable critical flow, data loss/security exposure, no workaround.
- High: major function broken or bad workaround.
- Medium: partial impact with workaround.
- Low: cosmetic/minor.

## Reporting
Weekly/summary: scope tested, pass/fail, blocked, open defects by severity, risks, evidence links, changes since last report.
```
