# Website Production Skills

An original, English-only suite of **26 Agent Skills** for delivering websites end to end: discovery and scoping -> requirements -> architecture -> planning -> UX/UI/content -> frontend -> database/backend/auth/security/privacy -> QA/QC/automation -> release -> DevOps/observability/analytics -> handover and maintenance.

- **Version**: v1.0.2 (2026-12-21)
- **License**: MIT (see [`LICENSE`](LICENSE))
- **Coverage**: 26 skills in 7 groups, 26 reference checklists/templates, and 2 zero-dependency HTML scanners
- **Token profile**: median ~853 tokens per `SKILL.md`, ~29-token median description, ~760 always-on description tokens per step if all 26 skills are installed
- **Language**: all skills, references, scripts, and documentation are English only
- **Static checks**: PASS 26/26, 0 errors, 0 warnings; tool tests PASS 4/4; English-only language check PASS

> Static checks validate structure, token budget, links, scripts, and safety patterns. They do not replace real-model evaluation. The 26-scenario A/B plan is in [`eval/suite-eval-plan.md`](eval/suite-eval-plan.md); real-model runs have not been executed yet.

## Skill groups

- **Planning and architecture (5)**: `web-orchestrator`, `web-discovery-scoping`, `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning`
- **UX, UI, and content (3)**: `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing`
- **Frontend and web quality (4)**: `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`
- **Backend, data, security, and privacy (5)**: `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`, `web-privacy-compliance`
- **QA, QC, automation, and release (4)**: `web-qa-strategy`, `web-qc-testing`, `web-test-automation`, `web-release-gates`
- **DevOps, operations, and handover (4)**: `web-devops-deployment`, `web-observability-incident`, `web-analytics`, `web-maintenance-handover`
- **Cross-cutting (1)**: `web-context-efficiency`

Full catalog with token estimates, triggers, and support files: [`skills/README.md`](skills/README.md).

## Installation

Each skill follows the standard `SKILL.md` layout: the folder name is the skill ID, frontmatter contains `name` and `description`, and detailed checklists/templates live in `references/`. Install only the phases you need to keep always-on token overhead low.

```powershell
# List all skills with body and description token estimates
node scripts/install-suite.mjs --list

# Install the planning phase into a test project (recommended)
node scripts/install-suite.mjs --dest C:\path\to\project\.opencode\skills `
  --ids=web-orchestrator,web-discovery-scoping,web-requirements-spec,web-solution-architecture,web-delivery-planning

# Install all 26 skills (adds ~760 description tokens per agent step)
node scripts/install-suite.mjs --dest C:\path\to\project\.opencode\skills --force
```

OpenCode scans project `.opencode/skills/<id>/SKILL.md`, global `~/.config/opencode/skills/`, and is compatible with `.claude/skills/` and `.agents/skills/`. Only `name` and `description` are advertised until a skill is invoked.

> During testing, install selected skills into a separate test project with `--ids`; do not point the agent's `skills` directory directly at this repository's `skills/` folder.

## Verification

```powershell
# Static audit: frontmatter, token budget, sections, relative links, risk patterns, script syntax, English-only check
node scripts/validate-suite.mjs

# Functional tests: bad/good fixtures for the 2 HTML scan scripts
node scripts/test-suite-tools.mjs
```

Outputs:

- `eval/suite-audit.json`: per-skill metrics and audit status
- `eval/suite-tools-test.json`: scanner fixture test results

## Evaluation

- 26-scenario routing and A/B evaluation procedure: [`eval/suite-eval-plan.md`](eval/suite-eval-plan.md)
- Scenario definitions: [`eval/suite-test-cases.csv`](eval/suite-test-cases.csv)
- Result sheet template: [`eval/results-template.csv`](eval/results-template.csv)
- Version history: [`eval/suite-changelog.md`](eval/suite-changelog.md)

Copy `eval/results-template.csv` to a local `eval/results-suite-<YYYYMMDD>.csv` file for each evaluation round. Local result files are gitignored.

## Repository layout

```text
website-production-skills/
|-- README.md
|-- LICENSE
|-- .gitignore
|-- docs/
|   `-- suite-blueprint.md          # workflow, gates, roles, design principles, coverage, testing
|-- eval/
|   |-- results-template.csv        # A/B result sheet template
|   |-- suite-audit.json            # static audit output
|   |-- suite-changelog.md          # version history
|   |-- suite-eval-plan.md          # evaluation plan
|   |-- suite-test-cases.csv        # 26 routing + A/B scenarios
|   `-- suite-tools-test.json       # HTML scanner test output
|-- scripts/
|   |-- install-suite.mjs           # list and install selected skills
|   |-- test-suite-tools.mjs        # fixture tests for the 2 HTML scanners
|   `-- validate-suite.mjs          # static suite audit
`-- skills/
    |-- README.md                   # full skill catalog
    `-- web-<id>/
        |-- SKILL.md                # trigger, workflow, rules, example, verification, anti-patterns
        |-- references/*.md         # checklists/templates loaded on demand
        `-- scripts/*.mjs           # HTML scanners in web-accessibility and web-seo
```

## Design blueprint

See [`docs/suite-blueprint.md`](docs/suite-blueprint.md) for the G0-G6 lifecycle map, role-to-skill mapping, design principles, coverage by project size, testing loop, and release criteria.

## License

Released under the **MIT License**. See [`LICENSE`](LICENSE).
