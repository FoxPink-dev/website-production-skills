# SEO launch checklist

## Crawl and index
- [ ] `robots.txt` allows CSS/JS/needed content and is reachable; staging/preview is `noindex`.
- [ ] XML sitemap lists canonical, indexable, 200 URLs and is referenced in `robots.txt` or submitted.
- [ ] Canonical tags are correct and consistent on paginated, filtered, and duplicated pages.
- [ ] Redirect map for moved URLs uses single-hop 301s; old URLs return no chains/loops.
- [ ] Custom 404 returns 404; server errors are not masked as 200.
- [ ] Auth-gated pages are intentionally excluded from indexing.

## On-page
- [ ] Page-to-intent map exists; no cannibalizing duplicate pages in scope.
- [ ] Unique title and meta description within display limits and aligned with intent.
- [ ] One `h1`, logical heading order, short readable URLs.
- [ ] Internal links are `<a href>` with descriptive text; important pages reachable within a few clicks.
- [ ] Informative images have alt text; filenames/slugs are meaningful.
- [ ] Content has real value, author/expertise signals where relevant, and no thin doorway pages.

## Rendering and structured data
- [ ] Primary content and metadata are in initial HTML or robust prerender, not hidden behind broken client rendering.
- [ ] Canonical/robots meta conflict checked (no `noindex` + canonical to another indexable URL by mistake).
- [ ] JSON-LD validates and every marked-up property matches visible content.
- [ ] `hreflang` includes self and return links; locale content is genuinely localized.

## Post-launch
- [ ] Sitemap submitted; Search Console/Bing property verified.
- [ ] 404/5xx, index coverage, and Core Web Vitals monitored for 2–4 weeks.
- [ ] Backlinks from key partners/old site point to new URLs or redirect correctly.
- [ ] No accidental `Disallow: /` or wide `noindex` in production.
