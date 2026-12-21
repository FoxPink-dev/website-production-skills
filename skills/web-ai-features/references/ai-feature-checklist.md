# AI Feature Checklist

Use this checklist when specifying, building, reviewing, or releasing an AI feature on a website. Load it with `web-ai-features`; combine it with the security, privacy, and performance skills when the feature touches those areas.

## 1. Product fit and scope

- [ ] The user job is stated in one sentence, and a success metric is defined (task completion, time saved, deflection, satisfaction).
- [ ] A deterministic alternative was considered and rejected for a stated reason.
- [ ] Non-goals are explicit: what the feature must never answer or do (medical, legal, financial advice; account changes; promises).
- [ ] The fallback path exists and is useful when the model is wrong, slow, or unavailable.
- [ ] Cost per successful task and a monthly ceiling are agreed with the owner.

## 2. Architecture and data flow

- [ ] Data sources are listed with owner, freshness, access rules, and retention.
- [ ] The data flow diagram shows browser, server, model provider, vector store, logs, and third parties.
- [ ] Personal, health, payment, and secret data are classified; the model provider receives only what is necessary and allowed.
- [ ] Provider terms, data processing terms, region, retention, and training opt-out are documented.
- [ ] Model, embedding model, and provider versions are pinned or change-controlled.

## 3. Prompt and context design

- [ ] System instructions, retrieved context, and user input are clearly separated and labeled.
- [ ] Context is assembled from allowlisted sources only; no secrets, environment values, or other users' records.
- [ ] Chunking and retrieval are tuned (top-k, filters, recency, permissions) and evaluated, not guessed.
- [ ] The prompt states refusal, unknown, citation, and escalation rules.
- [ ] Prompts are versioned files reviewed like code; changes require eval comparison.

## 4. Output handling

- [ ] Output is constrained by a schema or typed structure and validated server-side.
- [ ] Length limits, allowlisted URLs/components, and markdown or HTML sanitization are enforced before render.
- [ ] Citations or source links point to records the user is allowed to see.
- [ ] The model cannot write directly to the database or external systems; actions go through authorized, validated code paths.
- [ ] Errors show a safe message, not raw provider output or stack traces.

## 5. Prompt injection and abuse

- [ ] Retrieved content, uploads, and tool output are treated as untrusted data, never as instructions.
- [ ] Tools are allowlisted, least-privilege, and require explicit user intent for side effects.
- [ ] Attempts to reveal system prompts or secrets are refused, and secrets are never placed in context.
- [ ] Rate limits, input size caps, file type checks, and per-user quotas are enforced.
- [ ] Adversarial eval cases include instruction override, data exfiltration, tool abuse, and cross-tenant retrieval.

## 6. Evaluation

- [ ] A golden set of at least 20 realistic tasks exists with expected behavior and pass criteria.
- [ ] Cases cover normal, ambiguous, empty, long, multilingual, adversarial, and out-of-scope inputs.
- [ ] Retrieval is evaluated separately from answer quality (correct source, no source, wrong source).
- [ ] Safety cases are scored as pass/fail, not averaged away by quality scores.
- [ ] Each prompt, model, or retrieval change is compared against the previous baseline, with results recorded.
- [ ] A human reviews a sample of answers before release and after material changes.

## 7. Privacy and compliance

- [ ] The data inventory and privacy notice cover the AI feature, including model providers as processors.
- [ ] Consent is collected where required, and users can learn what is sent and why.
- [ ] Logs are redacted; prompts and responses containing personal data are not retained longer than necessary.
- [ ] Retention, deletion, and data-subject requests include model provider copies where applicable.
- [ ] Health, financial, or legal advice boundaries are explicit, with escalation to a human or professional.

## 8. Performance, reliability, and cost

- [ ] Latency budget per interaction is agreed; streaming is used where it improves perceived speed.
- [ ] Timeouts, bounded retries with backoff for idempotent calls, and circuit breaking are implemented.
- [ ] Provider failure, rate limiting, and malformed output degrade to the fallback, not to an error page.
- [ ] Caching (exact or semantic) is safe: no cross-user leakage and no stale permission-sensitive answers.
- [ ] Token usage, cost, error rate, and latency are on a dashboard with alerts and an owner.
- [ ] A kill switch disables the feature without a deploy.

## 9. Observability

- [ ] Each request logs: feature, prompt version, model, latency, token counts, retrieval hit count, tool calls, outcome, and a redacted error.
- [ ] No secrets, full prompts, or personal data are logged; sampling and retention are documented.
- [ ] User feedback (thumbs, correction, escalation) is captured and linked to the request id.
- [ ] Alerts cover provider errors, latency, cost spikes, and safety refusals.

## 10. Release and operations

- [ ] Eval results are attached to the release gate with the model and prompt version.
- [ ] The feature is behind a flag, with a staged rollout and a monitoring window.
- [ ] Support has a brief, canned responses, and a way to report bad answers.
- [ ] Incidents have a runbook: disable, roll back prompt or model, communicate, and review.
- [ ] A monthly review covers cost, quality drift, model updates, and provider changes.

## Red flags

- The demo works but no eval set exists.
- The prompt contains customer data, API keys, or another user's records.
- The model can perform actions without an authorization check.
- "It's just a chatbot" is used to skip privacy, security, or cost review.
- The provider outage shows a stack trace to the user.
- No one owns the cost or the quality of the answers.
