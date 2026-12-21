---
name: web-frontend-engineering
description: Use when implementing website UI, components, routing, forms, data fetching, responsive behavior, or build setup. Skip for visual direction, backend logic, or test planning.
license: MIT
---

# Frontend Engineering

Build accessible, fast, maintainable interfaces that match the design system and API contracts.

For a fix spanning two or more files, write a short `TASK.md` (goal, scope, acceptance check, stop conditions) before editing and update it at handoff.

## Workflow

1. Inspect the repository first: framework, routing, styling approach, design tokens, component conventions, test setup, and existing scripts. Plan the component tree and state ownership before editing.
2. Build semantic structure: landmarks (`header`, `nav`, `main`, `footer`), one logical `h1`, correct heading order, lists for lists, buttons for actions, links for navigation.
3. Implement responsive layout with the existing tokens and breakpoints. Use mobile-first CSS where it fits the codebase; prevent horizontal overflow; reserve space for images, embeds, and async content.
4. Implement state explicitly:
   - Loading, empty, error, success, and unauthorized states.
   - Server data via a typed client; handle cancellation and stale responses on route changes.
   - Mutations show pending state, prevent double submit, and reconcile with server truth.
   - Error boundaries or route-level fallbacks for unexpected failures.
5. Build forms carefully: visible labels, correct input types and autocomplete, inline validation on blur/submit, server-side error mapping, preserved input after failure, and a clear success state.
6. Apply performance and accessibility budgets while coding: optimized images with dimensions, lazy loading below the fold, font strategy, code splitting for heavy routes, keyboard access, visible focus, reduced motion, and focus restoration for dialogs.
7. Handle metadata and routing: per-page titles/descriptions, canonical URLs where relevant, custom 404/500, redirects, and locale-aware URLs if applicable.
8. Run the real verification commands: install from lockfile if needed, lint, typecheck, unit/component tests, production build. Exercise key pages in a browser at mobile and desktop widths; inspect console and network for errors.
9. Document new env vars, feature flags, and non-obvious decisions; hand off selectors/test ids needed by automation.

## Rules

- No secrets, private API keys, or service credentials in client code or `NEXT_PUBLIC_`/`VITE_` variables.
- Do not introduce a new UI library, state manager, or CSS framework unless the existing stack cannot meet the requirement.
- Validate on the server as well as the client; client validation is UX, not security.
- Do not hand-roll authentication, crypto, or payment logic.
- Report unrelated security, accessibility, or data issues you notice with severity and an owner; do not silently fix or ignore them.

## Output, Handoff, and Stop

- **Output:** implemented UI with states, routing, forms, data-fetching behavior, build settings, and passing local checks.
- **Handoff:** reviewable build and implementation notes to `web-accessibility`, `web-seo`, `web-performance`, and `web-qa-strategy`.
- **Stop:** typecheck, build, or critical tests fail; API states are missing; a security issue is unresolved; or a data migration has no rollback path.

## Example

For a booking form, keep the selected slot in URL/route state, disable submit while pending, map a `409 slot_taken` response to the date step with three alternative slots, and preserve the patient's entered details. Show a skeleton while availability loads and an empty state when no clinician matches the filter.

## Verification

- [ ] Lint, typecheck, tests, and production build pass.
- [ ] No console errors, failed requests, or hydration warnings on key pages.
- [ ] Pages render at 360px, 768px, and 1280px without overflow or broken layout.
- [ ] Every async area has loading, empty, error, and success states.
- [ ] Keyboard-only flow works for navigation, dialogs, menus, and forms.
- [ ] No secrets in bundle; env vars documented.
- [ ] Metadata and 404/error routes behave as specified.

## Anti-patterns

- Using `div` with click handlers instead of semantic buttons/links.
- Fetching in effects without cancellation or race protection.
- Layout shift from unsized images, injected banners, or web fonts.
- Disabling scroll or focus without a keyboard escape path.
- Silencing type/lint errors instead of fixing the cause.

See [frontend review checklist](references/frontend-checklist.md) before handoff, and [PWA and mobile web](references/pwa-mobile.md) for installability, offline behavior, push, and mobile quality.
