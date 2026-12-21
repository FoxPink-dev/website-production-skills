# Site Search

Use when a website has enough content that users need to find things: docs, products, bookings, articles, or a knowledge base. Pair with `web-backend-api` for the index and query service and `web-accessibility` for the combobox pattern.

## Start with the job

- Which job is search doing: find a known item, explore a topic, filter a catalog, or ask a question?
- For a small site, navigation and a sitemap may beat a weak search box. Search that returns bad results is worse than none.
- Decide what is searchable and what must never be indexed (private, tenant, draft, or personal content).

## Index design

- Choose the simplest engine that meets relevance needs: database full-text search for moderate content, a hosted search service for advanced ranking/facets, or a prebuilt static index for fully static sites.
- Index structured fields, not just raw HTML: title, headings, body, type, locale, URL, dates, tags, permissions.
- Respect permissions at query time. Never put private or cross-tenant records in a shared index.
- Define freshness: index on publish, retry failures, and expose lag. Add a reindex command.
- Normalize text: lowercase, strip HTML, handle accents and unicode, and configure stemming per language.

## Query and ranking

- Normalize input, handle typos (fuzzy matching with care), synonyms, and stop words.
- Rank by relevance, then tie-break with recency, popularity, or content type. Make ranking explainable and testable.
- Highlight matched terms in results safely (escape HTML).
- Cap query length, reject empty/oversized queries, and rate-limit to prevent abuse.

## Results UX

- Visible label, placeholder example, clear button, and loading/error states.
- Autocomplete or suggestions with keyboard support, but do not hide the full results page behind it.
- Result items: title, snippet, type, breadcrumb or URL, and date where useful.
- Filters/facets with counts, applied-filter chips, sorting, and pagination or "load more" with a stable URL state.
- Preserve query and filters in the URL so results are shareable and back-button safe.

## Zero results

- Show the query, spelling suggestions, popular or related links, and a contact route.
- Log zero-result queries as a content-gap backlog; review them monthly.

## Accessibility

- Use the combobox/listbox ARIA pattern with a label, `aria-expanded`, `aria-controls`, and active option management.
- Full keyboard support: arrows, Enter, Escape, Tab out.
- Announce result counts politely; do not move focus unexpectedly.
- Results are a normal list of links with meaningful text.

## Privacy and analytics

- Log query text only as long as needed, with no personal data; aggregate and review retention.
- Track top queries, zero-result rate, click-through, and refinements.
- Do not send query text to third-party analytics without consent and a privacy review.

## Performance

- Debounce input, abort stale requests, cache popular queries, and render incrementally.
- Keep the index small; exclude bodies you never rank on.
- Measure p95 latency for search and for the first result click.

## Testing

- Relevance fixtures: known queries with expected top results.
- Permission tests: a user cannot retrieve another tenant's or a private record.
- Edge cases: empty, one character, very long, unicode, emoji, SQL/HTML injection strings, no results.
- Load test the top queries and the autocomplete path.

## Verification

- [ ] Index content, permissions, and freshness are defined and testable.
- [ ] Ranking has fixtures and is explainable.
- [ ] Results page is keyboard accessible with complete states.
- [ ] Zero results help the user and feed a content backlog.
- [ ] Query logs exclude personal data and have retention.
- [ ] p95 latency is within the page budget.

## Anti-patterns

- Shipping a search box backed by a raw `LIKE '%q%'` over HTML.
- Indexing private or tenant data in a shared index.
- Autocomplete that traps focus or cannot be used without a mouse.
- A blank "no results" page.
- Logging full query strings with user identifiers forever.
