# Suite Roadmap and Known Gaps

Purpose: track what the suite covers well, what is partial, and what is missing, so upgrades are planned from evidence instead of guessed. Review after each release and whenever L3 results arrive. Real-model evidence outweighs opinion.

## Status legend

- **Strong**: dedicated skill plus references, contracts, and often an executable check.
- **Partial**: guidance exists inside another skill or a single reference.
- **Gap**: no guidance yet.
- **Out of scope**: intentionally not covered.

## Coverage by area

| Area | Status | Where |
|------|--------|-------|
| Discovery and scoping | Strong | `web-discovery-scoping` |
| Requirements | Strong | `web-requirements-spec` |
| Architecture and planning | Strong | `web-solution-architecture`, `web-delivery-planning` |
| IA, flows, and UX specs | Strong | `web-information-architecture` |
| Visual design system | Strong | `web-visual-design-system` |
| Content, microcopy, and i18n | Strong | `web-content-ux-writing` (+ i18n reference) |
| Frontend engineering | Strong | `web-frontend-engineering` |
| Accessibility | Strong | `web-accessibility` + HTML scanner |
| SEO | Strong | `web-seo` + HTML scanner |
| Performance | Strong | `web-performance` + Lighthouse budget checker |
| Backend and API | Strong | `web-backend-api` (+ payments and email references) |
| Database design | Strong | `web-database-design` |
| Auth and access control | Strong | `web-auth-access` |
| Application security | Strong | `web-application-security` |
| Privacy, consent, and tracking | Strong | `web-privacy-compliance` + tracker scanner |
| QA, QC, automation, release | Strong | `web-qa-strategy`, `web-qc-testing`, `web-test-automation` (+ verification loop), `web-release-gates` |
| DevOps, observability, incidents | Strong | `web-devops-deployment`, `web-observability-incident` |
| Analytics and experimentation | Strong | `web-analytics` (+ experimentation reference) |
| AI features on websites | Strong | `web-ai-features` |
| Context efficiency | Strong | `web-context-efficiency` |
| Agent operating model | Strong | `web-orchestrator` references (packet, rules, memory, review, execution) |
| Handover and maintenance | Strong | `web-maintenance-handover` |

## Known gaps

### P1 - next candidates (reference-level)

| Gap | Why it matters | Proposed home |
|-----|----------------|---------------|
| CMS implementation patterns | Choosing headless vs traditional, preview, editorial workflow, media, scheduled publishing is common website work | `web-content-ux-writing` or a new skill if triggers stay distinct |
| Site search | Query understanding, zero results, faceting, index freshness are frequently missing | `web-information-architecture` + `web-backend-api` |
| Content migration | Moving a legacy site without losing SEO equity or pages | `web-seo` + `web-information-architecture` |
| Usability testing | Validating flows with real users before build or launch | `web-information-architecture` + `web-qa-strategy` |
| Feature flag platform patterns | Flags are referenced across release and devops but not designed in depth | `web-devops-deployment` |
| Real-time and queues | WebSockets, SSE, outbox, and job reliability appear in booking and checkout flows | `web-backend-api` |

### P2 - later, only with evidence

- GraphQL and schema-first API contracts.
- Infrastructure-as-code depth beyond environments, CDN, and backups.
- Media pipeline (uploads, transcoding, image CDNs).
- PDF, invoice, and receipt generation.
- Captcha and bot-defense patterns.
- Localization QA automation.
- Contrast checker and internal link checker scripts for `web-accessibility` and `web-seo`.
- Framework-specific companions (React, Next.js, Laravel, Django) as opt-in profiles.

### Out of scope

- Machine-learning model training and data science pipelines.
- Marketing/ad operations and paid media.
- Legal advice; the suite routes legal questions to counsel.
- Vendor certifications and cloud exam prep.

## How to decide the next upgrade

1. A gap becomes P1 when it appears in real L3 scenarios or repeated client work, not just in a market comparison.
2. Prefer reference-level depth inside an existing skill while the always-on description budget (1,300 tokens) is full.
3. Add a new skill only when it has a distinct trigger, its own workflow, at least one positive and one negative trigger case, and a scenario.
4. Every upgrade ships with docs, changelog, version bump, and a passing audit.
5. Remove or merge skills that keep failing trigger tests or duplicate another skill's job.
