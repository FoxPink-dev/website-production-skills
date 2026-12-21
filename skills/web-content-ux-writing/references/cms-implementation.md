# CMS Implementation

Use when a website needs a content management system: choosing one, designing the content model, or wiring preview, publishing, and media. Pair with `web-content-ux-writing` for the content model and `web-application-security` for the admin surface.

## Choose the model

| Model | Fits when | Watch |
|-------|-----------|-------|
| Traditional (server-rendered CMS) | Editors want a familiar admin, plugins cover needs, hosting is managed | Plugin security and updates, performance, customization limits |
| Headless API CMS | Frontend is custom, multiple channels, editors need structured content | Preview complexity, pricing per seats/entries, webhook reliability |
| Git-based / file CMS | Content is docs/markdown, developers own the repo, cheap static hosting | Editor UX for non-technical staff, media handling, concurrent editing |
| Hybrid / composable | Marketing site plus app, best-of-breed pieces | Integration and ownership cost |

Decide with the people who will edit daily. A CMS editors refuse to use is a failed CMS. Check: localization, roles, preview, media, scheduling, audit trail, export, cost at expected volume, and lock-in risk (can we export everything?).

## Content model first

- Define content types, fields, field types, validation, required fields, relationships, and localization settings before building pages.
- Align the model with IA page types and states, not with individual pages.
- Use references for shared entities (author, category, location) instead of duplicating text.
- Keep presentation out: no "red box" fields. Provide structured options and let the frontend render them.
- Version the schema in code (migrations or schema files), review changes, and back up content before breaking changes.

## Editorial workflow

- Roles: author, editor, publisher, admin. Least privilege; editors cannot change deployment settings.
- Draft -> review -> publish, with scheduled publishing where needed.
- Preview before publish, and a clear "what will the world see" view.
- Audit trail: who changed what, when, with restore for accidental deletion.
- Content locking or conflict warnings for concurrent edits.

## Preview

- Draft preview URLs are token-protected, short-lived, noindex, and never public.
- Preview renders with the same components and data as production; a preview that lies is worse than none.
- Share preview links with the client for approval, with an expiry.

## Media

- Validate type and size server-side; scan or sanitize uploads; strip EXIF where it carries location or personal data.
- Generate responsive variants and serve via CDN with long-lived caching and content hashes.
- Require alt text for meaningful images, and allow decorative images to be marked as such.
- Enforce quota and retention; unused media accumulates cost and risk.

## Rendering and caching

- Choose static generation, incremental regeneration, or server rendering per page type. Content pages can often be static; personalized pages cannot.
- Invalidate cache on publish via webhooks, with a retry and a manual purge path.
- Set sensible cache headers and test that an edit appears within the promised time.

## Security and operations

- Protect the admin route: strong auth, MFA for editors, rate limits, session expiry, and no public admin path exposure.
- Patch the CMS and plugins; remove unused plugins; pin versions; review plugin permissions.
- Back up content and media on a schedule, and test a restore.
- Export must work: if the vendor disappears, you keep the content.

## Verification

- [ ] An editor can draft, preview, schedule, publish, and revert without developer help.
- [ ] Preview matches production and is not publicly indexable.
- [ ] Roles and audit trail are enforced.
- [ ] Media is validated, transformed, and cached correctly.
- [ ] Publish invalidation works and is monitored.
- [ ] Content and media can be exported and restored.

## Anti-patterns

- Choosing a CMS by trend instead of editor needs and export ability.
- Page-shaped content types that force a new type for every page.
- Hardcoding content in templates while a CMS sits unused.
- Granting editors deployment or plugin-install rights.
- Storing originals only in the CMS with no backup or export.
