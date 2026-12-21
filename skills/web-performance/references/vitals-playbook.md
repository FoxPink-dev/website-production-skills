# Core Web Vitals playbook

## Targets at p75 mobile

| Metric | Good | Needs work | Poor |
|--------|------|------------|------|
| LCP | <= 2.5s | 2.5–4.0s | > 4.0s |
| INP | <= 200ms | 200–500ms | > 500ms |
| CLS | <= 0.1 | 0.1–0.25 | > 0.25 |
| TTFB (supporting) | <= 0.8s | 0.8–1.8s | > 1.8s |

## Symptom to first checks

**High TTFB**
- Slow server handler or uncached page; database queries without indexes; external API awaited on the request path; missing CDN edge cache; redirect chains.

**LCP image/text late**
- Hero loaded via CSS or client JS; missing preload/fetchpriority; oversized image; render-blocking CSS/fonts; client-side rendering delaying main content.

**INP poor**
- Long JS tasks during interaction; heavy hydration; large event handlers; third-party scripts on main thread; unthrottled input handlers.

**CLS**
- Images/iframes/ads without dimensions; injected banners; web fonts causing swap/reflow; skeleton with different size than content.

## Budget worksheet

| Template | LCP | INP | CLS | TTFB | JS KB | Image KB | Requests | Third-party scripts |
|----------|-----|-----|-----|------|-------|----------|----------|---------------------|

Measure with field data first, then lab tooling under mobile CPU/network throttling. Repeat at least three runs and record the median. Keep a before/after table with date, build, environment, and notes.
