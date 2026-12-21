---
name: web-seo
description: Use when planning or auditing technical SEO, metadata, structured data, crawlability, or content indexation. Skip for accessibility, paid ads, visual copy editing, or redirect plumbing with no search impact.
license: MIT
---

# Technical and On-Page SEO

Make the site crawlable, understandable, and useful to search engines without sacrificing users or accessibility.

## Workflow

1. Define search goals and a page-to-intent map: one primary search intent per indexable page, target audience, locale, and the action the page should drive.
2. Check crawl and index foundations: HTTPS, clean 200 URLs, single-hop 301 redirects for moves, intentional `robots.txt`, XML sitemap, canonical tags, no accidental `noindex`, and no important pages blocked by auth or JS-only rendering.
3. Optimize on-page elements:
   - Unique descriptive `<title>` and meta description aligned with intent.
   - One clear `h1`; logical heading hierarchy; descriptive internal links; crawlable `<a href>` navigation.
   - Natural language and useful depth; no keyword stuffing or doorway pages.
   - Descriptive alt text for informative images; file names and URL slugs that read well.
4. Verify rendering: primary content and metadata appear in server-rendered or pre-rendered HTML where crawlers need them. Check that client-side routing produces real URLs and status codes, and that lazy content is discoverable.
5. Add structured data only where accurate: Organization, LocalBusiness, BreadcrumbList, Article, Product/Offer, FAQ (only visible Q&A), Event. Validate JSON-LD and ensure marked-up content is visible to users.
6. Handle internationalization with correct `hreflang` and locale URLs, and ensure content quality per locale. Avoid machine-translated thin pages.
7. Manage migrations: map old URLs to new, preserve redirects, update internal links and sitemaps, and monitor 404/5xx and index coverage after launch.
8. Never use cloaking, hidden text, link schemes, fake reviews, or misleading schema.

## Output, Handoff, and Stop

- **Output:** crawl, index, on-page, and structured-data findings; redirect or migration map; and scanner results with manual review notes.
- **Handoff:** approved fixes and metadata rules to `web-frontend-engineering`, `web-content-ux-writing`, and `web-analytics`; launch evidence to `web-release-gates`.
- **Stop:** production pages are accidentally noindexed, the redirect map is incomplete, schema is misleading, or launch indexation lacks an owner.

## Example

For a local clinic service page: title `Physiotherapy in District 3 | Clinic Name`, meta description with service and booking action, one `h1`, medically reviewed content, `LocalBusiness`/`MedicalClinic` JSON-LD matching the visible address and hours, internal links from the services hub, and a sitemap entry. Validate on staging before launch.

## Verification

- [ ] Every indexable page has unique title, meta description, canonical, and one `h1`.
- [ ] Main content and links are present in rendered HTML; status codes and redirects are correct.
- [ ] `robots.txt` and sitemap are valid and consistent; staging is noindexed.
- [ ] Structured data validates and matches visible content.
- [ ] `hreflang` and canonical logic are consistent for multilingual sites.
- [ ] Run `scripts/scan-html-seo.mjs <file-or-dir>` and review warnings manually.
- [ ] No black-hat or misleading tactics are present.

## Anti-patterns

- Targeting the same keyword with many near-duplicate pages.
- Relying on meta keywords or keyword density.
- Marking up FAQs/reviews that are not visible on the page.
- Blocking CSS/JS or important routes in `robots.txt` while expecting indexing.
- Launching without redirects from old URLs.

See [SEO launch checklist](references/seo-checklist.md) and run `scripts/scan-html-seo.mjs` for static HTML checks. Use [content migration](references/content-migration.md) for domain, CMS, or structure moves.
