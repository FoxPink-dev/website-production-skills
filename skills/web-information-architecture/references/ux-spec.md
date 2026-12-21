# IA and page-state handoff template

```markdown
# IA spec: <release or feature>
Version / owner:

## Journeys
| Journey | User | Entry points | Steps | Success | Main failure/recovery |
|---------|------|--------------|-------|---------|-----------------------|

## Sitemap and URLs
| Page/template | URL pattern | Parent/nav location | Purpose | Primary action | Indexable? |
|---------------|-------------|---------------------|---------|----------------|------------|

## Template spec: <name>
- Users and intent:
- Primary action / secondary actions:
- Data required (fields, source, freshness):
- Content blocks in priority order:
- States: loading | empty | error | success | unauthorized | not-found | partial | long content
- Mobile behavior / breakpoints:
- Empty/error microcopy needs:
- Analytics events:
- Accessibility notes:
- Open questions / owner:

## Flows
1. Entry:
2. Decision:
3. Failure and recovery:
4. Completion and follow-up (email, notification, return visit):

## Redirects and legacy URLs
| Old URL | New URL | Type | Reason |
|---------|---------|------|--------|
```

Definition of done: an engineer can build every state without inventing UX, and a tester can derive test cases directly from the state list.
