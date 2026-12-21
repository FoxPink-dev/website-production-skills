# WCAG 2.2 AA verification checklist

Use the checklist by principle, mark Pass / Fail / N/A, and attach evidence (screenshot, screen-reader note, or command output) for failures.

## 1. Perceivable
- [ ] Informative images have descriptive `alt`; decorative images use `alt=""`.
- [ ] Video has captions; audio/video has transcripts where required.
- [ ] Color is not the only way to convey state, errors, links, or required fields.
- [ ] Text contrast >= 4.5:1; large text >= 3:1; UI components and focus >= 3:1.
- [ ] Content reflows at 320px width and 400% zoom (or 200% browser zoom) without two-dimensional scrolling, except data tables/maps.
- [ ] Text spacing adjustments (line/paragraph/letter/word) do not clip content.

## 2. Operable
- [ ] All functionality works by keyboard; tab order follows meaning.
- [ ] Focus indicator is visible on every interactive element.
- [ ] No keyboard trap; overlays close with Escape and restore focus.
- [ ] Page has descriptive title; skip link available when navigation is long.
- [ ] No automatically moving/auto-playing content lasting >5s without pause (unless essential).
- [ ] Flashing content stays below seizure thresholds.
- [ ] Target sizes are at least 24×24 CSS px or have sufficient spacing (44×44 preferred on touch).

## 2b. Dialog and modal focus

- [ ] The dialog has `role="dialog"` (or `alertdialog`), `aria-modal="true"`, and an accessible name via `aria-labelledby`.
- [ ] Opening moves focus to the first meaningful element or the dialog heading; focus never stays behind the overlay.
- [ ] Tab and Shift+Tab cycle inside the dialog; background content is inert or `aria-hidden`.
- [ ] Escape closes the dialog (unless unsaved data would be lost; then confirm), and focus returns to the trigger.
- [ ] Date pickers and similar grids support arrow keys, Home/End, PageUp/PageDown, roving tabindex, and expose `aria-selected`/`aria-disabled` states.
- [ ] Month or step changes are announced through a polite live region, including the selected date.
- [ ] The backdrop closes only when safe, and the close button has a label.
- [ ] Nested dialogs keep a single focus trap for the topmost dialog.

## 3. Understandable
- [ ] Page language and language changes are programmatically identified.
- [ ] Labels and instructions are visible and persist; errors identify the field and explain how to fix.
- [ ] Error prevention/confirmation/review exists for legal, financial, or data-deleting submissions.
- [ ] Navigation and component labels are consistent across pages.

## 4. Robust
- [ ] Valid enough markup; IDs are unique; no duplicate interactive attributes.
- [ ] Custom widgets expose name, role, value/state, and keyboard behavior.
- [ ] Status messages are announced without moving focus (live region or alert role when appropriate).
- [ ] Third-party embeds passed the same checks or have a documented accessible alternative.

## Test set
- [ ] Automated scanner (axe/HTML checker) on priority templates.
- [ ] Keyboard-only walkthrough of sign-in, navigation, forms, checkout/booking, dialogs.
- [ ] Screen reader smoke test (e.g., NVDA/VoiceOver) of 2–3 critical journeys.
- [ ] Zoom/reflow and mobile touch check.
- [ ] Findings logged with WCAG criterion, severity, owner, and retest result.
