# Acceptance criteria and NFR guide

## Scenario patterns

- **Happy path:** Given a valid cart, when payment succeeds, then an order is created once and a receipt is shown.
- **Validation:** Given a missing required field, when I submit, then the field is marked, the message explains recovery, and no request is sent.
- **Permission:** Given a viewer role, when I open `/admin/users`, then access is denied without leaking records.
- **State:** Given the first load, then a loading indicator appears; on failure, an error with retry replaces it; on empty data, an explanation and next action appear.
- **Boundary:** For limits such as file size, pagination, and date ranges, test just below, exactly at, and just above the limit.
- **Idempotency:** Given the same retry or submit twice, then only one order/message/record is created.

## NFR categories and example targets

| Category | Example measurable requirement | Verification |
|----------|-------------------------------|--------------|
| Performance | LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75 mobile | Field/lab report on key templates |
| Accessibility | WCAG 2.2 AA on priority journeys | Automated scan + manual keyboard/screen-reader checks |
| Compatibility | Latest two versions of Chrome, Safari, Firefox, Edge; 360px to 1440px | Browser/device matrix |
| Security | No high/critical finding open; authz tests pass for every role | Security review + negative tests |
| Privacy | Non-essential tags blocked before consent; retention defined per data field | Cookie/network inspection + data inventory |
| Reliability | 99.9% monthly availability; RPO 24h; RTO 4h | Monitoring + restore drill |
| SEO | Unique title/meta, canonical, sitemap, indexable main content | Source crawl + Search Console checks |
| Observability | Request ID in logs; alerts for 5xx and critical journey failure | Dashboard/alert test |

## Definition of ready

A story is ready for build when it has: role/outcome, acceptance criteria, design reference or states, data/API contract, NFR impact, test approach, dependencies, and owner. Otherwise return it with specific missing items.
