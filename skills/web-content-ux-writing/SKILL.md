---
name: web-content-ux-writing
description: Use when planning website content, UX microcopy, CMS content models, editorial workflows, or localisation. Skip for visual styling, backend storage, or technical SEO crawling.
license: MIT
---

# Content Strategy and UX Writing

Make content complete, structured, and easy to use before it blocks design, build, or launch.

## Workflow

1. Run a content inventory for every page template: owner, source, status, review/approval, migration need, and locale. Mark missing content as a tracked risk.
2. Model content in the CMS: content types, fields, relationships, required/optional, validation rules, reusable blocks, draft/preview/publish workflow, roles, and scheduled publishing.
3. Write UX copy:
   - Page title and intro state the value and next step.
   - Buttons use specific verbs matching the outcome.
   - Form labels stay visible; help text prevents errors; errors say what happened and how to fix it.
   - Empty states explain why and offer a next action; confirmations state the result.
4. Apply plain-language editing: short sentences, active voice, consistent terminology, no unexplained jargon. Align tone with the brand without sacrificing clarity.
5. Align with SEO and accessibility: unique title/meta per page, meaningful headings, descriptive link text, useful alt text for informative images, captions/transcripts for media, stable slugs.
6. Design for localisation: avoid string concatenation, leave room for longer text, use locale-aware dates/numbers/currency, define glossary and RTL needs.
7. Run editorial QA: facts/claims verified, legal pages reviewed, links valid, metadata present, CMS fields complete, preview approved.

## Rules

- Content is a deliverable with an owner and due date; it is not "fill it in later".
- Error messages never blame the user and never expose internal errors or stack traces.
- Do not keyword-stuff or write different copy for users versus search engines.
- Alt text describes purpose/content; decorative images use empty alt.

## Output, Handoff, and Stop

- **Output:** content model, page copy and microcopy for normal, empty, error, and success states, plus localization notes and approval status.
- **Handoff:** approved content and term rules to `web-information-architecture`, `web-seo`, and `web-accessibility`.
- **Stop:** regulated or legal copy lacks approval, claims are unsupported, or the locale and translation owner is missing.

## Example

Weak error: `Invalid input.`
Better: `Enter a date on or after today. Bookings open 30 days ahead.` This names the fix and the rule. For a saved-search empty state: `No saved searches yet. Search for a service and choose "Save search" to see it here.`

## Verification

- [ ] Every template has an owner, status, and approver.
- [ ] CMS fields cover required content, validation, and preview.
- [ ] No placeholder or lorem ipsum copy remains in scope.
- [ ] Errors, empty states, buttons, and confirmations are clear and actionable.
- [ ] Metadata, headings, alt text, and links pass SEO/accessibility checks.
- [ ] Localisation needs are recorded and strings are not concatenated.

## Anti-patterns

- Designing pages with repeated fake text.
- Placeholder-only form labels that disappear when typing.
- Vague buttons such as "Submit" or "Click here".
- Publishing unverified claims, copied competitor text, or machine-translated legal pages.

Use [content model template](references/content-model.md) for CMS and editorial planning, [i18n and localization](references/i18n-localization.md) when the site serves more than one language or locale, and [CMS implementation](references/cms-implementation.md) when choosing or wiring a CMS.
