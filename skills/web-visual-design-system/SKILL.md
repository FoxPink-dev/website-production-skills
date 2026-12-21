---
name: web-visual-design-system
description: Use when setting visual direction, design tokens, component styles, responsive layouts, or reviewing UI for generic AI slop. Skip for flow architecture, styling logic, or implementing an approved design system.
license: MIT
---

# Visual Design System

Create a coherent, accessible visual system with deliberate design choices instead of default template aesthetics.

## Workflow

1. Write a one-paragraph art direction from brand, audience, and task: three tone words, one or two real references for principles (not copies), and explicit things to avoid.
2. Define design tokens before screens:
   - Color: semantic roles (surface, text, muted, border, primary, success/warning/danger) with accessible pairs.
   - Typography: families, scale, weights, line heights, measure, responsive behavior.
   - Spacing, radii, borders, shadows, motion durations/easing, and breakpoints.
3. Design a small component set (buttons, links, inputs, selects, tables, cards, tabs, dialogs, alerts, navigation, pagination, empty states) with every state: default, hover, focus-visible, active, disabled, loading, error, selected, empty, read-only.
4. Compose layouts around hierarchy and scanning: clear page title, primary action, content group order, readable line length, whitespace, density appropriate to task. Define responsive rules and touch targets (at least 44px where practical).
5. Remove generic filler: no interchangeable centered hero, random gradient blobs, card grids with no priority, emoji as icons, low-contrast gray text, lorem ipsum, or decorative motion that ignores reduced-motion.
6. Bake in accessibility: contrast, visible focus, non-color cues, zoom/reflow, text resizing, labeled states. Validate with `web-accessibility`.
7. Document the system: tokens, component variants and measurements, do/don't examples, asset sources, and handoff links. Review against real content and edge cases.

## Rules

- Tokens are the single source of truth; no one-off hex values or spacing in screens.
- Every interactive element needs visible focus, disabled, loading, and error treatment where relevant.
- Use real or representative content, never placeholder text, in reviews.
- Brand expression comes from typography, composition, imagery, and tone; do not copy another brand's layout and assets.

## Output, Handoff, and Stop

- **Output:** art direction, design tokens, component states, responsive and accessibility rules, and a review record against generic AI-slop patterns.
- **Handoff:** approved design system to `web-frontend-engineering`, `web-accessibility`, and `web-information-architecture`.
- **Stop:** contrast, focus, or state rules fail, art direction is unapproved, or a component interaction is inaccessible.

## Example

For a clinic booking site, use calm neutral surfaces, one trustworthy accent color, a clear serif or humanist heading face, and a high-contrast primary "Find a time" action. Cards show availability and price without decorative icons; the mobile layout puts date, clinician, and confirm action in that order.

## Verification

- [ ] Art direction and do/don't list are recorded.
- [ ] Color, type, spacing, radius, elevation, motion, and breakpoint tokens exist.
- [ ] Core components include every interaction and data state.
- [ ] Text contrast meets 4.5:1 (3:1 for large text), focus is visible, zoom/reflow works.
- [ ] Layout was reviewed at mobile, tablet, desktop, long content, and empty data.
- [ ] Handoff notes and component specs are complete.

## Anti-patterns

- Picking fonts and colors one screen at a time.
- Designing only pixel-perfect desktop happy paths.
- Using low-contrast gray text or icon-only controls without labels.
- Copying a trendy template and calling it a brand system.

Use [design review checklist](references/design-review.md) during critique.
