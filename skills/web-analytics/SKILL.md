---
name: web-analytics
description: Use when defining KPIs, event taxonomy, conversion tracking, consent-aware tags, UTM rules, or dashboards. Skip for privacy notices, DSAR handling, or reporting with no tracking design.
license: MIT
---

# Web Analytics and Measurement

Measure the journeys that matter with a clean, privacy-respecting event taxonomy and dashboards people can trust.

## Workflow

1. Build a KPI tree from business goals: acquisition, activation, conversion, retention, revenue, and support load. Define one primary metric and supporting metrics per key template/journey, with formula, owner, segments, and baseline/target.
2. Define an event taxonomy before tagging:
   - Naming convention such as `object_action` (`booking_started`, `booking_confirmed`).
   - Event description, trigger, page/location, properties (name, type, allowed values), required/optional, user/account ID rules, and PII prohibition.
   - Version and owner for each event; deprecate old events explicitly.
3. Plan collection:
   - Load non-essential analytics/marketing tags only after valid consent per `web-privacy-compliance`.
   - Avoid duplicate page views across SPA route changes; define virtual page rules.
   - Use a consistent UTM convention (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`) with lowercase documented values.
   - Prefer server-side events for revenue/booking confirmations when client events are unreliable; include an event ID to deduplicate.
4. Implement conversion definitions and funnels aligned with actual user journeys, not vanity metrics. Track errors/abandonment alongside conversions.
5. Validate with `web-qc-testing`: use debug/real-time views, network requests, and test transactions to confirm event names, properties, counts, consent blocking, and cross-domain behavior. Define acceptance tests per event.
6. Build dashboards for specific decisions: traffic/landing performance, journey funnel, device/geo/content breakdown, technical errors, and campaign ROI. Annotate deploys, campaigns, and outages.
7. Set governance: analytics owner, property/access review, data retention settings, internal traffic exclusion, bot filtering, and quarterly taxonomy review.

## Output, Handoff, and Stop

- **Output:** KPI tree, event and UTM taxonomy, consent-gated tag plan, dashboard definitions, and validation evidence.
- **Handoff:** measurement spec and verified events to `web-privacy-compliance`, `web-frontend-engineering`, `web-seo`, and `web-maintenance-handover`.
- **Stop:** tags can fire before consent, event properties may capture personal data, or a KPI lacks an owner, baseline, or decision it will drive.

## Example

Booking funnel events: `service_viewed` (service_id) → `booking_started` (service_id, source) → `slot_selected` (clinic_id) → `booking_confirmed` (booking_id, value, currency, method). Server sends `booking_confirmed` with a shared event ID so client + server duplicates are deduplicated. Test card transactions in debug mode verify property values before launch.

## Verification

- [ ] KPI definitions include formula, owner, baseline, target, and segment.
- [ ] Every event has name, trigger, typed properties, and PII review.
- [ ] No non-essential tags fire before consent; decline stops them.
- [ ] Conversion events verified end-to-end with debug/network evidence.
- [ ] UTM convention documented; internal/bot traffic filtered.
- [ ] Dashboards answer specific questions and annotate releases/campaigns.
- [ ] Event registry owner and review cadence defined.

## Anti-patterns

- Sending emails, names, or free-text user input as analytics properties.
- Counting page views twice in SPA navigation.
- Defining conversions differently in ads, analytics, and backend reports.
- Buying traffic without UTM discipline.
- Trusting dashboards nobody validated.

Use [event taxonomy template](references/event-taxonomy.md) as the shared registry, and [experimentation](references/experimentation.md) when validating a change with an A/B test.
