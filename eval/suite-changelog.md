# Changelog - Website Production Skills Suite

## v1.0.2 - 2026-12-21

### Added
- MIT `LICENSE` for public release.
- `.gitignore` rules for local evaluation outputs, dependencies, and temporary files.
- Scenario-based A/B result sheet template in `eval/results-template.csv`.

### Changed
- Public repository contains only the original 26-skill suite, its tooling, and suite documentation.
- Made `suiteDir` in `eval/suite-audit.json` relative (`skills`) instead of an absolute local path.
- Updated repository documentation for standalone public use.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; language check PASS.
- Tool tests: 4/4 passed.

## v1.0.1 - 2026-12-21

### Changed
- Standardized all suite documentation in English (`README.md`, `skills/README.md`, `docs/suite-blueprint.md`, `eval/suite-eval-plan.md`, `eval/suite-changelog.md`).
- Fixed a non-ASCII encoding artifact in `eval/suite-test-cases.csv` (`cliche`).

### Added
- English-only language hygiene check in `scripts/validate-suite.mjs`: flags accented Latin letters in skills, references, scripts, and documentation so non-English text cannot regress silently.

### Verified
- Static audit: PASS 26/26; 0 errors, 0 warnings; language check passed.
- Tool tests: 4/4 passed.

## v1.0.0 - 2026-12-21

### Added
- 26 original Agent Skills in `skills/` covering 7 groups:
  - Planning and architecture (5): `web-orchestrator`, `web-discovery-scoping`, `web-requirements-spec`, `web-solution-architecture`, `web-delivery-planning`.
  - UX, UI, and content (3): `web-information-architecture`, `web-visual-design-system`, `web-content-ux-writing`.
  - Frontend and web quality (4): `web-frontend-engineering`, `web-accessibility`, `web-seo`, `web-performance`.
  - Backend, data, security, and privacy (5): `web-database-design`, `web-backend-api`, `web-auth-access`, `web-application-security`, `web-privacy-compliance`.
  - QA, QC, automation, and release (4): `web-qa-strategy`, `web-qc-testing`, `web-test-automation`, `web-release-gates`.
  - DevOps, observability, analytics, and handover (4): `web-devops-deployment`, `web-observability-incident`, `web-analytics`, `web-maintenance-handover`.
  - Cross-cutting (1): `web-context-efficiency`.
- 26 reference templates/checklists and 2 zero-dependency HTML scanners (`scan-html-a11y.mjs`, `scan-html-seo.mjs`).
- Tooling: `scripts/validate-suite.mjs`, `scripts/install-suite.mjs`, `scripts/test-suite-tools.mjs`.
- Documentation: `skills/README.md`, `docs/suite-blueprint.md`, `eval/suite-eval-plan.md`, `eval/suite-test-cases.csv` (26 scenarios).
- Routing and A/B evaluation plan for the suite.

### Testing
- Static audit: PASS 26/26; 0 errors, 0 warnings; median ~853 tokens/SKILL.md; description median ~29 tokens; progressive 26/26; 28 support files; 2 scripts.
- Tool tests: 4/4 passed (bad/good fixtures for 2 HTML scanners).
- Install smoke test: installed 2 skills into a temp folder successfully; `--list` shows 26 skills totaling ~760 description tokens.
- Real-model A/B evaluation has not been run yet; the procedure is in `eval/suite-eval-plan.md`.

### Principles
- All skills, scripts, and documentation are original work authored in English for this repository.

## Template for the next version

```markdown
## v1.x.y - YYYY-MM-DD
### Changes
- Skill / file:
- Reason (which scenario, before/after score):
### Re-testing
- L1 static audit:
- L2 tool tests:
- L3 related scenarios:
```
