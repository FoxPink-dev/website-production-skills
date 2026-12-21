# Internationalization and Localization

Use when a website serves more than one language or locale, or when copy will be translated. Separate internationalization (i18n, making the product locale-ready) from localization (l10n, the translated content).

## Decide the model first

- Which locales, regions, and languages at launch, and which are planned? Language and region are different (`pt-BR` vs `pt-PT`, `en-US` vs `en-GB`).
- Is content machine-translated, human-translated, or authored per locale? Who approves each?
- Which locales are RTL? Which need different legal, date, currency, or name rules?
- Is the URL strategy decided? (`/en/`, subdomain, or domain) One canonical URL per locale, with `hreflang` alternates and `x-default`.

## Content and copy rules

- Write source copy in plain English: short sentences, no idioms, no humor that depends on culture, no concatenation.
- Use full messages, not sentence fragments glued together. `"Welcome, " + name` breaks grammar in other languages. Use placeholders with meaning: `{count, plural, one {...} other {...}}`.
- Prefer ICU MessageFormat or a library with plural, select, and number/date formatting. Never build plurals with `if (n === 1)`.
- Allow 30-40% text expansion for labels, buttons, and errors; test German, Finnish, and Vietnamese strings in the UI.
- Avoid text embedded in images. If unavoidable, provide localized assets and alt text per locale.
- Keep a glossary and a tone/term guide per language; product names and legal terms are decisions, not free translation.
- Do not translate: code, URLs, email addresses, brand names, or legal text that requires a professional.

## Engineering rules

- Centralize strings in one resource per locale with stable keys (`booking.error.slotTaken`), not scattered literals.
- Detect locale from an explicit user choice first, then the URL, then `Accept-Language`; never force a country from IP without an easy switch.
- Format numbers, currency, dates, times, addresses, names, and phone numbers with `Intl` or platform equivalents; store raw values, format at render.
- Use a time zone per booking or user, not the server's zone, and make the time zone visible where it matters.
- Set the HTML `lang` and `dir` attributes per page or component; use CSS logical properties (`margin-inline-start`) instead of left/right.
- Mirror layout for RTL, but do not mirror icons that represent direction-independent things (clocks, media controls).
- Test with pseudo-localization (long strings, accents, brackets) before real translations exist.
- Keep translation keys out of analytics events; event names stay stable across locales.

## Workflow

1. Inventory user-facing strings, emails, PDFs, meta tags, alt text, aria labels, and errors. Include server and client.
2. Choose the library and file format; set fallback chain and a missing-key policy that fails loudly in development and gracefully in production.
3. Set up the translation handoff (spreadsheet or TMS), with context, screenshots, character limits, and glossary.
4. Integrate translations into CI: validate keys, detect unused and missing keys, and fail on malformed ICU messages.
5. Review in the real UI for truncation, wrapping, RTL, and sorting. Automated checks cannot see meaning.
6. Track locale quality after launch (search terms, support tickets, fallback usage) and iterate.

## SEO and accessibility

- One canonical URL per locale; add `hreflang` and `x-default`; never auto-redirect against the user's explicit choice.
- Localize titles, descriptions, headings, slugs where sensible, and structured data (`inLanguage`, `address`, `openingHours` per location).
- `lang` attributes must be accurate; screen readers switch pronunciation based on them. Use `lang` on mixed-language spans.
- Error messages and form labels must be translated and associated; test with a screen reader in at least one non-English locale.

## Verification

- [ ] Every locale renders without missing keys or raw ICU placeholders.
- [ ] Long strings and RTL do not break layout or hide actions.
- [ ] Dates, currencies, numbers, and time zones are correct for each locale.
- [ ] `lang`, `dir`, `hreflang`, and canonical URLs are correct per page.
- [ ] Emails, PDFs, errors, and meta tags are localized, not only the main UI.
- [ ] A native speaker reviewed the highest-traffic flows.

## Anti-patterns

- Translating after launch "when we have time", with strings buried in code.
- Concatenating sentences or assuming English word order.
- Using flags as the only language selector (a flag is a country, not a language).
- Machine-translating legal or medical text without professional review.
- Formatting dates as `MM/DD/YYYY` everywhere.
- Testing only with English text expanded to a wider screen.
