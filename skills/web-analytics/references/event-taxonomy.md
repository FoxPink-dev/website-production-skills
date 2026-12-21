# Analytics event taxonomy template

## KPI definitions
| Metric | Formula | Owner | Segment | Source of truth | Baseline | Target |
|--------|---------|-------|---------|-----------------|----------|--------|

## Event registry
| Event name | Description / trigger | When fired (client/server) | Properties (name: type/allowed values) | Required | PII check | Owner | Version |
|------------|-----------------------|----------------------------|----------------------------------------|----------|-----------|-------|---------|

Rules:
- Names use `object_action`, lowercase snake_case, past tense for completed actions (`booking_confirmed`, `signup_completed`).
- No emails, phone numbers, names, addresses, tokens, or free-text notes.
- Include `event_id` for server/client deduplication where both may fire.
- Mark required properties and validate in test/debug mode.

## UTM convention
| Parameter | Allowed values / format | Example |
|-----------|-------------------------|---------|
| utm_source | platform name, lowercase | google, newsletter |
| utm_medium | channel type | cpc, email, social, referral |
| utm_campaign | campaign slug + month | spring_checkup_2026-03 |
| utm_content | variant/creative | hero_a |
| utm_term | keyword (paid only) | physiotherapy |

## Validation checklist per event
- [ ] Fires once per action; not on page load unless intended.
- [ ] Property values and types match registry; missing optional fields handled.
- [ ] Consent mode blocks event before opt-in.
- [ ] Conversion counted in backend source of truth and reconciled with analytics.
- [ ] Test evidence linked (debug screenshot/network log).
