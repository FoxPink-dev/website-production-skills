# Frontend handoff checklist

## Structure and behavior
- [ ] Semantic landmarks and heading order; one `h1` per page; document `lang` and title set.
- [ ] Buttons perform actions; links navigate; no click-only `div`/`span` controls.
- [ ] Loading, empty, error, success, unauthorized, and not-found states exist.
- [ ] Forms have labels, validation timing, server error mapping, pending state, and double-submit protection.
- [ ] Route changes update title, focus, and announce errors where needed.
- [ ] Modals/menus manage focus, Escape, and return focus to the trigger.

## Resilience and data
- [ ] API failures show retry/recovery without losing user input.
- [ ] Requests are cancelled or ignored when the route/filter changes.
- [ ] No secrets in client bundle or public env variables.
- [ ] Long lists/tables have pagination or virtualization where needed.
- [ ] Optimistic updates reconcile or roll back on server failure.

## Visual and responsive
- [ ] Uses tokens/components from the design system; no stray one-off values.
- [ ] Checked at 360px, 768px, 1280px; no horizontal scroll or clipped controls.
- [ ] Images and embeds have dimensions/aspect ratio; below-fold media lazy loads.
- [ ] Focus visible, contrast checked, reduced motion respected, touch targets adequate.
- [ ] Long text, empty data, and missing images do not break layout.

## Build and runtime
- [ ] Lint, typecheck, tests, and production build pass from a clean install.
- [ ] Console and network are clean on primary routes.
- [ ] Error tracking captures unhandled errors without PII.
- [ ] Environment variables and feature flags documented.
- [ ] Selectors/test ids for automated critical journeys are stable.
