# Content Migration

Use when moving a website from an old domain, CMS, or platform to a new one, or doing a large restructure. Pair with `web-information-architecture` for the new structure and `web-qc-testing` for parity checks.

## Inventory before anything

- Crawl the old site and export the sitemap; merge with CMS exports and server logs.
- For every URL record: status, content type, title, traffic, backlinks, last modified, owner, and destination (keep, merge, redirect, retire).
- Decide what not to migrate: duplicates, test pages, stale promotions, legal pages that must be rewritten.
- Freeze the old content or set a change freeze window during cutover.

## URL mapping

- Keep the same URL whenever possible; it is the cheapest migration.
- One-to-one 301 for moved pages. Map many old pages to one new page only when the content genuinely merged.
- Avoid redirect chains and loops: point directly at the final URL.
- Normalize consistently: http -> https, www vs non-www, trailing slash, uppercase, query parameters.
- Retire pages with 410 when content is intentionally gone, or redirect to the closest relevant page.
- Keep the redirect map in version control and generate server rules from it.

## Content parity

- Map every old field to a new field; list fields with no destination.
- Migrate media, and rewrite internal links in bodies and documents.
- Recreate tables, embeds, forms, and shortcodes as components, not pasted HTML.
- Carry over metadata: title, meta description, canonical, Open Graph, structured data, hreflang, and image alt text.
- Re-author or review legal pages, prices, contact details, and hours instead of copying blindly.
- Run a sample-by-template visual diff, not just page-by-page spot checks.

## Staging and cutover

- Staging is `noindex` and protected; never let it compete with production.
- Test redirects on a copy with the real server config, including 404 and 410 behavior.
- Cut over with a plan: DNS TTL lowered in advance, deploy, redirects active, sitemap resubmitted, analytics and Search Console verified.
- Keep the old site reachable until the new one is verified (where the platform allows).

## Post-launch

- Crawl the new site and diff against the redirect map: every old URL must land on 200 or a deliberate 410.
- Watch 404 reports, Search Console coverage, and ranking/traffic for 4-6 weeks; fix missed redirects weekly.
- Update internal links, canonical tags, sitemaps, and external profiles.
- Remove test content and staging references.
- Keep the redirect map for at least a year.

## Rollback

- Keep the previous deployment and DNS settings recoverable.
- Define a trigger for rollback (traffic collapse, error spike, broken checkout) and who decides.
- Do not delete the old content or database until the new site is stable.

## QA checks

- Automated link check on the new site, plus redirect status matrix for every old URL.
- SEO scan (titles, canonical, meta, structured data) and accessibility scan on migrated templates.
- Sample content review by a human for tone, truncation, and encoding issues.
- Forms, search, and checkout tested end to end after migration.

## Verification

- [ ] Full URL inventory with a destination for every entry.
- [ ] Redirect map tested: no chains, loops, or unintended 404s.
- [ ] Metadata, media, and structured data migrated.
- [ ] Staging is noindex; production canonical and sitemap updated.
- [ ] Post-launch crawl diff is clean, with a monitored 404 report.
- [ ] Rollback path and owner are documented.

## Anti-patterns

- Changing URLs and structure at the same time as the platform migration.
- Redirecting everything to the homepage.
- Trusting a bulk import without a parity report.
- Leaving the staging site indexable.
- Deleting the old site on day one.
