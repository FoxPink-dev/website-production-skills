---
name: web-performance
description: Use when setting performance budgets, diagnosing slow pages, or optimizing Core Web Vitals and frontend/backend latency. Skip for accessibility, SEO metadata, functional correctness, or capacity planning.
license: MIT
---

# Web Performance and Core Web Vitals

Measure first, fix the largest bottleneck, and verify improvements on real user conditions without breaking functionality.

## Workflow

1. Define budgets and baseline: identify key templates and devices; record field p75 Core Web Vitals (LCP, INP, CLS) if available plus lab metrics (TTFB, total bytes, request count, main-thread time) on mobile throttling. Default targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75.
2. Find the critical path for the worst template: server response time, redirects, render-blocking CSS/JS, font loading, hero image discovery, hydration cost, third-party tags, sequential data waterfalls, and long tasks.
3. Optimize server and delivery: caching and CDN rules, compression, HTTP/2 or newer, image transformation, connection reuse, and database/index fixes for slow endpoints. Avoid uncached HTML only when correctness allows.
4. Optimize assets:
   - Serve responsive modern image formats with explicit dimensions; prioritize the true LCP image; lazy-load below-the-fold media; use placeholders only if they do not hurt LCP.
   - Self-host or preconnect/load fonts efficiently, subset where feasible, use `font-display` intentionally, and avoid invisible text or swap layout shifts.
   - Code-split by route and interaction, remove unused JS/CSS, defer non-critical scripts, and audit third-party tags with their owners.
5. Optimize rendering and runtime: reserve space for dynamic content; avoid layout thrash; reduce hydration and long tasks; virtualize huge lists; debounce expensive inputs; use skeletons that match final layout.
6. Re-measure with the same conditions, repeat runs, and compare medians. Check that accessibility, visual stability, and features still work. Add regression protection: budgets in CI, bundle-size checks, Lighthouse CI or equivalent where practical, and field monitoring.
7. Document the bottleneck, change, before/after numbers, and remaining trade-offs.

## Rules

- Do not trade away accessibility, correctness, or privacy for a metric.
- Do not lazy-load the primary hero/LCP image or hide content behind scroll-triggered effects.
- Do not load a heavy third-party script without an owner and a measurable purpose.
- Lab scores are diagnostic; prioritize real-user p75 data when available.

## Output, Handoff, and Stop

- **Output:** performance budgets, field and lab baselines, bottleneck evidence, prioritized fixes, and before/after measurements.
- **Handoff:** budgets and verified results to `web-frontend-engineering`, `web-backend-api`, `web-devops-deployment`, and `web-release-gates`.
- **Stop:** the baseline or measurement method is missing, a critical journey breaches budget without an accepted mitigation, or a change improves speed while harming correctness or accessibility.

## Example

A booking page has LCP 4.8s on mobile. The hero image is a 2.4 MB PNG loaded via CSS background, two font families block text, and a chat widget loads synchronously. Fix: convert hero to responsive AVIF/WebP with `srcset` and explicit dimensions, preload it, subset one font family, defer chat until interaction, and cache the availability endpoint. Re-measure LCP and confirm no CLS regression.

## Verification

- [ ] Baseline and budgets are recorded for key templates and devices.
- [ ] After-change medians are compared under the same conditions.
- [ ] LCP, INP, CLS, and TTFB targets are met or exceptions documented.
- [ ] No CLS introduced; no functionality, accessibility, or SEO regression.
- [ ] Heavy assets and third parties have an owner and review date.
- [ ] Monitoring or CI budget check is in place.

## Anti-patterns

- Optimizing only the desktop lab score while mobile field data stays poor.
- Lazy-loading everything, including above-the-fold content.
- Adding a large animation library for small decorative effects.
- Shipping performance changes without before/after evidence.

See [Web Vitals playbook](references/vitals-playbook.md) for symptom-to-fix guidance. Run `node scripts/check-budget.mjs <lighthouse-report.json>` to enforce performance budgets in CI.
