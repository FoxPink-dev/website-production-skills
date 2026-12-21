# PWA and Mobile Web

Use when a website must work well on phones or be installable: responsive layout, offline behavior, push, or an app-like experience. Pair with `web-performance`, `web-accessibility`, and `web-frontend-engineering`.

## Decide the scope first

- Installable (manifest + service worker + HTTPS)?
- Offline-capable for which content? A full offline app is a different product from an offline error page.
- Push notifications? These need permission UX, a backend, and a clear value.
- Native app instead? A PWA cannot do everything; state the tradeoff.

For many sites, mobile quality matters more than installability. Fix the responsive and performance basics before adding a service worker.

## Manifest and installability

- `manifest.webmanifest` with `name`, `short_name`, `icons` (192 and 512 px, plus a `maskable` icon), `start_url`, `scope`, `display`, `theme_color`, and `background_color`.
- Serve over HTTPS, register a service worker with a fetch handler, and provide an offline experience.
- Test install prompts on Chromium and iOS Safari. iOS has no `beforeinstallprompt`; document the Share -> Add to Home Screen path.
- Keep `start_url` and `scope` consistent with routing and auth.

## Service worker

- Version every cache and delete old caches on activate.
- Precache the app shell; use stale-while-revalidate for static assets, network-first for HTML, and never cache authenticated API responses or personal data blindly.
- Provide an offline fallback page instead of a browser error.
- Control updates: show "new version available" and reload deliberately. Do not call `skipWaiting` silently in the middle of a form.
- Treat the service worker as production code: test it, log errors, and have a kill-switch (unregister or a bypass flag).

## Push notifications

- Ask for permission only after explaining the value and after a user action; never on first load.
- Store subscriptions server-side with consent records, send only with consent, and stop after repeated failures.
- Provide a settings page to disable push, and respect quiet hours.
- Payloads carry no sensitive data; they can appear on a lock screen.

## Mobile web quality

- `<meta name="viewport" content="width=device-width, initial-scale=1">`; never disable zoom.
- Touch targets at least 44x44 px with spacing; no hover-only actions.
- Use correct input types (`email`, `tel`, `date`) and `autocomplete` for forms.
- Respect safe-area insets, use `100dvh` instead of `100vh` where needed, and avoid fixed elements covering content.
- Bottom navigation or sticky primary actions where they help; test one-handed reach.
- Support text scaling and reflow at 200% zoom without loss.
- Avoid heavy images and fonts; use `srcset`/`sizes`, modern formats, font-display, and budget-driven loading.

## Testing

- Device lab or emulation at 360, 390, 768, and 1280 px, plus one mid-tier Android and one iPhone.
- Throttled network and CPU; measure LCP, INP, and CLS on mobile.
- Offline, slow 3G, and flaky connection; update flow; storage quota.
- Screen reader and keyboard on mobile where possible.
- iOS-specific checks: storage eviction, no push on older versions, Safari quirks.

## Verification

- [ ] Manifest fields and icons pass installability checks.
- [ ] Offline fallback works and no personal data is cached.
- [ ] Update flow is visible and does not interrupt in-progress work.
- [ ] Touch targets, forms, safe areas, and zoom/reflow pass.
- [ ] Mobile performance is within budget on a throttled mid-tier device.
- [ ] Push permission is contextual, consented, and revocable.

## Anti-patterns

- Shipping a service worker without a cache versioning or update plan.
- Caching everything, including authenticated pages.
- Asking for notification permission on first load.
- Hover-only menus or tiny tap targets.
- Treating desktop Chrome as proof of mobile quality.
