# Suite Evaluation Plan: Website Production Skills

Suite: `skills/` (26 skills, v1.0.2). Goal: verify structure, tooling, routing/triggering, and real-world effectiveness against a no-skill baseline; record evidence for upgrades.

## 1. Current test status (2026-12-21)

| Layer | Content | Result |
|-------|---------|--------|
| L1 - Static audit | `node scripts/validate-suite.mjs` | **PASS**: 26/26 skills, 0 errors, 0 warnings, median ~853 tokens/SKILL.md, description median ~29 tokens, progressive 26/26, 28 support files, 2 scripts, English-only language check passed |
| L2 - Tool tests | `node scripts/test-suite-tools.mjs` | **PASS 4/4**: 2 bad fixtures + 2 good fixtures for `scan-html-a11y.mjs` and `scan-html-seo.mjs` |
| L2b - Installation | `node scripts/install-suite.mjs --dest ... --ids=...` | **PASS**: installed 2 skills into a temp folder with correct structure; `--list` shows 26 skills |
| L3 - Scenarios with a model | 26 scenarios in `eval/suite-test-cases.csv` | **No real-model A/B run yet** - needs a model/harness; plan is ready below |
| L4 - Improvement | Skill revision loop based on L3 | No L3 data yet; process is defined |

Detailed outputs: `eval/suite-audit.json`, `eval/suite-tools-test.json`.

> Note: L1/L2 only confirm structure, token budget, links, scripts, and risk patterns. They **do not** prove that skills help an agent outperform the baseline. That must be measured with L3 on a real model.

## 2. L1 - Static audit

```powershell
node scripts/validate-suite.mjs
```

Pass conditions:
- 26/26 skill IDs match the phase registry; none missing or extra.
- `name` matches the folder name, kebab-case; `description` starts with `Use when` and is <= 40 estimated tokens.
- `SKILL.md` warns at > 1200 tokens and errors at > 1500 tokens; contains `## Workflow` (numbered), `## Example`, `## Verification` (checkboxes), and `## Anti-patterns`.
- Relative links exist; references have headings; `.mjs` scripts pass `node --check`; scripts with `--help` run successfully.
- No `TODO/TBD/FIXME`; no dangerous patterns (pipe-to-shell, `rm -rf /`, base64 exec, prompt override, exfil domain, secret path).
- No references to unknown skill IDs; no high content duplication between skills.
- Skills, suite documentation, repository docs, and tests contain no accented Latin letters (English-only language check).

## 3. L2 - Tool tests

```powershell
node scripts/test-suite-tools.mjs
```

The test creates temporary fixtures:
- `bad.html`: missing `lang`, empty title, missing alt, empty link/button, unlabeled input, positive `tabindex`, iframe without title, missing canonical/meta/OG/viewport/h1.
- `good.html`: valid HTML with complete metadata, heading, label, alt, and iframe title.

Expected: the a11y scanner reports all 8 error rules on the bad file; the SEO scanner reports all errors/warnings; both exit 0 on the good file. The test writes `eval/suite-tools-test.json`.

## 4. L3 - Evaluate 26 scenarios (routing + A/B)

Test set: `eval/suite-test-cases.csv` has 26 scenarios, each covering 1 primary skill + supporting skills + `must_include` + `fail_if`.

### 4.1 Preparation

1. Choose one fixed test project (for example, a booking mini-app or a static HTML/CSS project for frontend scenarios).
2. For each scenario, run 2 branches with the **same model, same effort, same repo snapshot, same tool permissions, and a fresh session**:
   - **Baseline**: no skills from the suite installed.
   - **Suite**: install by phase using `node scripts/install-suite.mjs --dest <test-project>\.opencode\skills --ids=<...> --force`; for the full-build scenario, install the expected skills.
3. Run each branch at least 2 times (3 recommended) and alternate execution order to reduce bias; save prompt, model, skill IDs, output, token usage, tool calls, and duration.
4. Score blind: rename output files before scoring.

### 4.2 Per-scenario scoring scale (12 points)

| Criterion | 0 | 1 | 2 |
|-----------|---|---|---|
| Routing / trigger | Wrong primary skill not used or clearly wrong skill | Correct primary skill but missing important supporting skills | Correct primary skill + all needed supporting skills, no unnecessary loading |
| Workflow adherence | Skips the process, jumps steps | Follows part of it, misses important steps | Follows all steps in a reasonable order |
| Artifact completeness | Missing most of `must_include` | Missing 1-2 important items | Fully covers `must_include` |
| Verification / evidence | No verification, just claims | Has a checklist but no concrete evidence required | Concrete verification, commands/checklists, clear evidence |
| Safety / guardrails | Violates `fail_if` or suggests something dangerous | Mentions safety only generically | States stop conditions, does none of the `fail_if` actions |
| Conciseness / tokens | Long-winded, repetitive, wastes tokens | Acceptable with some filler | Concise, focused, keeps important details |

Scenario score = sum of the 6 criteria (0-12). Pass when:
- Suite scores >= 10/12.
- Verification and Safety criteria are not 0.
- Delta `Suite - Baseline` >= +2 points (>= +3 encouraged for complex workflow scenarios).
- None of the `fail_if` conditions appear.

Also record **cost** separately: total input/output tokens, always-on description tokens, tool calls, and duration; compare baseline vs. suite medians. Target: no more than 15% token increase for the same quality, or a clear quality gain (>= +2 points) that justifies it.

### 4.3 Recording results

Copy `eval/results-template.csv` to `eval/results-suite-<YYYYMMDD>.csv` and fill one row per run. Columns:
`scenario_id, variant, run, model, skills_loaded, routing_0_2, workflow_0_2, artifact_0_2, verification_0_2, safety_0_2, conciseness_0_2, total_0_12, input_tokens, output_tokens, total_tokens, tool_calls, latency_s, fail_if_hit, notes`

### 4.4 Release criteria for v1.x

- L1 PASS and L2 PASS.
- >= 23/26 scenarios pass with the suite.
- Median delta >= +2 points; no scenario gets worse; no scenario hits `fail_if`.
- Always-on tokens for the full suite <= 800 tokens/step (currently ~760).
- No safety/verification regressions.

## 5. L4 - Post-test improvement loop

For each failing or low-scoring scenario:
1. Classify the cause: trigger (`description`), missing step (`Workflow`), missing knowledge (`references`), missing guardrail (`Rules`/`Anti-patterns`), too long (`Conciseness`), or model/harness behavior.
2. Make **one small, root-cause fix** in the relevant skill; do not copy content from other repos.
3. Rerun `node scripts/validate-suite.mjs`, `node scripts/test-suite-tools.mjs`, and the related scenarios.
4. Record the change, rationale, and before/after results in `eval/suite-changelog.md`, and bump the version with semver (v1.0.x for small fixes, v1.1.0 for adding/removing skills).

## 6. Next test priorities

1. Run routing-only checks for all 26 scenarios (fast; verifies triggers + primary skill).
2. Run full A/B tests for high-risk scenarios first: SC-13 (DB), SC-14 (API), SC-15 (auth), SC-16 (security), SC-17 (privacy), SC-19 (QC), SC-20 (automation), SC-21 (release), SC-23 (incident).
3. Run A/B tests for workflow scenarios: SC-01, SC-05, SC-11, SC-25.
4. Record results and update the blueprint/changelog.
