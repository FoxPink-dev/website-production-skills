---
name: web-accessibility
description: Use when designing, implementing, or auditing WCAG 2.2 AA accessibility. Skip for SEO-only, visual-only, or backend-only work.
license: MIT
---

# Web Accessibility (WCAG 2.2 AA)

Find and remove barriers for keyboard, screen-reader, low-vision, cognitive, and mobile users through design, code, and verification.

## Workflow

1. Define scope: templates, components, and priority journeys, with WCAG 2.2 AA as the default target unless a stricter standard is required.
2. Check structure and semantics: correct `lang`, unique descriptive page title, landmarks, logical heading order, lists, tables with headers, and buttons/links used for their real purpose.
3. Verify keyboard operation on every interactive flow: logical tab order, visible focus, no keyboard trap, skip-to-content where useful, Escape closes overlays, focus moves into dialogs and returns to the trigger. Avoid positive `tabindex`.
4. Check forms: persistent visible labels, instructions before they are needed, `autocomplete`, specific error messages linked to fields, error summary for long forms, and no reliance on placeholder as label. Do not block paste in password fields without strong reason.
5. Check visual presentation: contrast 4.5:1 for normal text, 3:1 for large text and UI boundaries/focus indicators, 200% zoom and 320px reflow without loss, text spacing, no color-only meaning, and reduced-motion support.
6. Check content and media: meaningful alt text, empty alt for decorative images, captions and transcripts for media, descriptive link text, and clear language. Use ARIA only to fill gaps native HTML cannot cover, and test any custom widget pattern carefully.
7. Test with a mix of automated scanning, manual keyboard walkthrough, browser zoom, and at least a screen-reader smoke test on 2–3 critical journeys. Document each finding with location, step, expected/actual, and WCAG criterion.
8. Retest fixes and record evidence. Track open issues with severity and owner; do not sign off with open barriers on critical journeys.

## Rules

- An automated scan catches only part of the problem; manual keyboard and screen-reader checks are required.
- Do not use `aria-*` to paper over non-semantic HTML.
- Do not disable zoom, hide focus outlines without a replacement, or auto-play media with sound.
- Accessibility is part of definition of done, including third-party widgets you embed.

## Output, Handoff, and Stop

- **Output:** WCAG 2.2 AA findings or implementation notes, scanner output, and manual keyboard and assistive-technology evidence.
- **Handoff:** verified fixes or remediation list to `web-frontend-engineering`, `web-qc-testing`, and `web-release-gates`.
- **Stop:** a keyboard trap, missing accessible name or role, or inaccessible authentication or checkout flow remains; scanner output alone is not acceptable evidence for high-risk flows.

## Example

A custom date picker fails because it uses clickable `div`s and no keyboard support. Replace it with a labeled input plus a dialog grid that supports arrow keys, PageUp/PageDown for months, Enter to select, Escape to close, and returns focus to the input. Announce the selected date and errors via a live region.

## Verification

- [ ] Automated scan shows no serious violations on priority templates.
- [ ] Every priority journey completes using keyboard only.
- [ ] Focus is always visible and correctly restored after overlays.
- [ ] Form labels, errors, and instructions are programmatically associated.
- [ ] Text/UI contrast and 200% zoom/reflow pass.
- [ ] Screen-reader smoke test confirms names, roles, states, and reading order.
- [ ] Open issues have severity, owner, and retest evidence.

## Anti-patterns

- Treating an accessibility overlay/widget as a fix.
- Icon-only buttons without an accessible name.
- Placeholder-only labels or error messages far from the field.
- Removing focus outlines for aesthetics.
- Assuming automated "100 score" means accessible.

Use [WCAG checklist](references/wcag-checklist.md) and run `scripts/scan-html-a11y.mjs <file-or-dir>` for a first-pass HTML audit.
