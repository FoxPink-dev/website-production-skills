# Transactional Email and Messaging

Use when a website sends transactional email or messages: confirmations, password resets, receipts, reminders, notifications, or marketing. Pair with `web-backend-api` for delivery code and `web-privacy-compliance` for data.

## Architecture

- Choose one provider with a sending API, bounce/complaint webhooks, and a sandbox. Keep the provider behind a small internal interface so it can be swapped.
- Use separate environments, sending domains or subdomains, and API keys for development, staging, and production. Never send test mail from the production domain.
- Send through the server, never from the browser with an API key.
- Use an outbox pattern: write the message intent in the same transaction as the business change, then deliver asynchronously with retries.
- Give every message an idempotency key (for example the order id plus template) so retries do not duplicate.

## Authentication and deliverability

- Publish SPF for the sending domain, sign with DKIM, and set a DMARC policy. Start with `p=none` plus reporting, then move to `quarantine` or `reject` after reviewing reports.
- Align the visible From domain with the authenticated domain; use a dedicated subdomain for transactional mail so marketing reputation cannot damage it.
- Keep a plain-text alternative and a clear preheader. Avoid spammy subjects, all caps, and misleading reply-to.
- Set List-Unsubscribe headers for marketing; transactional mail still needs a real reply-to or support link.
- Monitor bounce and complaint rates. A complaint rate above about 0.1% is a stop-and-fix signal.

## Templates and content

- Design for email clients: table-based layout where needed, inline CSS, web-safe fonts, dark-mode testing, and a mobile-first width (about 600 px desktop).
- Keep images optional: meaningful alt text, no critical content only in images, readable with images blocked.
- Do not put secrets, one-time codes in the subject, or personal/health details in subjects or preheaders.
- Localize templates like any other content; do not concatenate sentences.
- Every link uses the production domain, not a provider default.

## Reliability

- Classify failures: permanent (invalid address, hard bounce) vs transient (timeout, 5xx, rate limit). Retry only transient failures with bounded exponential backoff.
- Dead-letter after the retry limit, alert, and expose a manual resend path.
- Honor provider rate limits and warm up new domains gradually.
- Deduplicate by idempotency key and suppress repeats for the same event.
- Store delivery status per message: queued, sent, delivered, bounced, complained.

## Security

- Strip or reject user input in headers (From, Reply-To, Subject) to prevent header injection.
- Verify provider webhook signatures before trusting bounce/complaint events; store events idempotently.
- Keep API keys in the secret manager, scoped per environment, rotated on a schedule.
- Host click-tracking or image proxies on your own trusted domain if used at all.

## Privacy

- Include email content, logs, and provider copies in the data inventory and retention schedule.
- Do not log full message bodies or recipient data; log message id, template, status, and redacted error.
- Support deletion and access requests across the provider where applicable.
- Marketing requires consent and an easy unsubscribe; transactional messages must stay transactional.

## Verification

- [ ] Test messages arrive in a sandbox and render on the major clients and mobile widths.
- [ ] SPF, DKIM, and DMARC pass for the production domain; reports are monitored.
- [ ] Retry, dead-letter, and dedupe behavior is proven with a failing provider stub.
- [ ] Bounce and complaint webhooks are signature-verified and idempotent.
- [ ] No secrets or sensitive data appear in subject, preheader, body, or logs.
- [ ] Unsubscribe and consent withdrawal work end to end.

## Anti-patterns

- Sending from `no-reply@` with no support route.
- Calling the provider synchronously inside a web request with no retry or outbox.
- Sharing one production key and domain across every environment.
- Treating a bounce as success because the API returned 200.
- Putting one-time codes or patient details in the subject line.
