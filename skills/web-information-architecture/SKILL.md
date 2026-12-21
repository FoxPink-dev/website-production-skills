---
name: web-information-architecture
description: Use when planning website pages, navigation, user flows, content hierarchy, or wireframe requirements. Skip for visual styling, copy editing, or implementing approved page structure.
license: MIT
---

# Information Architecture and UX Flows

Structure the site around user tasks so pages, navigation, states, and content have a clear purpose before visual design begins.

## Workflow

1. Translate requirements into priority user journeys: trigger, steps, decisions, success, and abandonment risks.
2. Define or update the sitemap and URL structure. Group pages by user mental model, not by internal team structure. Give every template a purpose and owner.
3. Design navigation and labeling: global nav, local nav, footer, search, breadcrumbs, and account menus. Labels must be specific and consistent; avoid clever names that hide meaning.
4. For each page template, write a page spec:
   - Purpose, primary action, secondary actions, target user.
   - Content blocks in priority order and data needed.
   - All states: loading, empty, error, success, unauthorized, not-found, partial data, long content, first visit.
   - Responsive and mobile behavior, including what collapses or moves.
5. Draw user flows covering entry points, decision branches, validation failures, recovery, and exit paths. Include emails, notifications, and return visits where relevant.
6. Prototype low-fidelity wireframes for complex or high-risk flows. Validate navigation labels or flows with a quick tree test or 3–5 user checks when stakes justify it.
7. Hand off the IA spec with state annotations to design, frontend, backend, SEO, and accessibility. Record unresolved design questions.

## Rules

- Every page needs one primary action; if there are two, split or prioritize.
- No orphan pages or dead-end states; every error has a recovery path.
- Design with real content length and extremes (zero items, hundreds of items, long names).
- Keep URLs stable and human-readable; do not expose internal IDs when a slug is expected.
- Accessibility and privacy needs are inputs to flows, not late fixes.

## Output, Handoff, and Stop

- **Output:** sitemap, URL and navigation model, user flows, and page specs covering primary actions, loading, empty, error, permission, and recovery states.
- **Handoff:** approved IA and page-state specs to `web-visual-design-system`, `web-content-ux-writing`, and `web-frontend-engineering`.
- **Stop:** primary journeys or content priorities are unresolved, page states omit recovery paths, or accessibility-critical flows have not been reviewed.

## Example

Booking flow for a clinic: service search → provider/date choice → patient details → review → confirmation → email/SMS reminder. Page spec for "Review booking" lists loading, slot-taken error with alternative times, expired hold, and payment-declined state. Mobile collapses the summary into a sticky expandable drawer above the confirm button.

## Verification

- [ ] Every must-have journey maps to pages and states.
- [ ] Every page template has a primary action, required data, and all states defined.
- [ ] Navigation labels are clear; no orphan pages or dead ends.
- [ ] Error and recovery paths are covered for each critical flow.
- [ ] Long/empty/partial content behavior is specified.
- [ ] Handoff notes exist for design, engineering, SEO, and accessibility.

## Anti-patterns

- Starting with "make it look nice" before deciding page purpose and hierarchy.
- Only designing the happy path with filled sample data.
- Mega-menus or page structures copied from a competitor without task analysis.
- Leaving URLs, redirects, and error pages to be invented during implementation.

See [UX spec template](references/ux-spec.md) for the handoff format, [site search](references/site-search.md) when the site needs search, and [usability testing](references/usability-testing.md) before build or launch decisions.
