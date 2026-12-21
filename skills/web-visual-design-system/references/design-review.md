# Visual design review checklist

Run this review on a real page with real content at 360px, 768px, and 1280px before handoff.

## Hierarchy and purpose
- [ ] The main purpose is obvious within the first screen; one primary action dominates.
- [ ] Headings, body, metadata, and actions follow a readable order.
- [ ] The layout works with empty, short, long, and missing content.
- [ ] There is no generic filler: meaningless hero, random icons, fake logos, or placeholder copy.

## System consistency
- [ ] Colors, spacing, radii, type styles, and shadows come from tokens.
- [ ] Similar actions look and behave the same across pages.
- [ ] Component states exist: hover, focus-visible, active, disabled, loading, error, empty, selected.
- [ ] Responsive behavior is intentional; nothing is merely squeezed.

## Readability and accessibility
- [ ] Body text is at least 16px and line length is comfortable (roughly 45–75 characters).
- [ ] Text contrast is at least 4.5:1 (3:1 for large text); UI boundaries and focus are at least 3:1.
- [ ] Information is never conveyed by color alone.
- [ ] Focus order matches visual order; focus is clearly visible; touch targets are large enough.
- [ ] Content reflows at 200% zoom and 320px width without horizontal scrolling.
- [ ] Motion is subtle and respects reduced-motion preferences.

## Task fit
- [ ] Forms show labels, help, validation, and error recovery near the field.
- [ ] Tables scan well: aligned numbers, clear headers, row actions discoverable.
- [ ] Destructive actions are distinct and require confirmation.
- [ ] Empty and error states tell the user what happened and what to do next.

## Handoff
- [ ] Tokens, assets, and component variants are linked.
- [ ] Open design decisions and owners are recorded.
