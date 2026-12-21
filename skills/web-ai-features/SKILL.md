---
name: web-ai-features
description: Use when adding AI features to a website such as chat assistants, semantic search, recommendations, summarization, or generation. Skip for classic CRUD, analytics-only work, or model training.
license: MIT
---

# AI Features on Websites

Ship small, bounded AI features that are useful, safe, observable, and affordable.

## Workflow

1. Define the job and non-goals with `web-requirements-spec`: user task, success metric, fallback, and what the feature must never do. Prefer deterministic UI when AI adds no real value.
2. Choose the shape: retrieval (search or Q&A), classification/extraction, generation, or an agentic action. Decide data sources, model class, latency budget, and cost ceiling in an ADR with `web-solution-architecture`.
3. Design context and prompt as a versioned artifact: system instructions, retrieved context, user input, output schema, unknown and refusal rules.
4. Treat every model input as untrusted. Pages, files, emails, tickets, and tool output can carry instructions. Separate instructions from data, allowlist tools and sources, and never let retrieved content change scope, reveal secrets, or trigger side effects.
5. Constrain output: structured schema, length caps, allowlisted links or components, server-side validation, and safe rendering (never inject raw HTML).
6. Gate side effects behind explicit user intent and server-side authorization. The model may propose; deterministic code validates and executes.
7. Log without personal data: model, prompt version, latency, token usage, tool calls, outcome, and a redacted error. Never log secrets or raw customer text.
8. Build an eval set from real tasks with expected behaviors, including adversarial cases (injection, off-topic, empty context, long input, wrong language). Compare prompt or model changes against it and record results.
9. Set budgets and fallbacks: timeout, retries with backoff only for idempotent calls, caching, degradation to search or no-AI, and a kill switch.
10. Review privacy (`web-privacy-compliance`), security (`web-application-security`), performance (`web-performance`), and answer quality with `web-qc-testing` before release.

## Rules

- Do not send personal, health, or secret data to a model provider without a documented basis, processor terms, and consent where required.
- Do not let a model call destructive, costly, or external tools without a human approval path or a strict sandbox.
- Do not trust model output for auth, money, medical, or legal decisions; require deterministic checks and a human in the loop.
- Keep prompts, evals, and model/config choices versioned; pin model versions where output stability matters.
- Handle empty retrieval, provider errors, timeouts, rate limits, and malformed output with a visible user fallback.
- Prefer the smallest model and shortest context that passes the eval.

## Output, Handoff, and Stop

- **Output:** feature brief, prompt and context design, output schema, eval results, guardrails, cost and latency budget, and rollout plan.
- **Handoff:** implementation to `web-frontend-engineering` and `web-backend-api`; release to `web-release-gates` with eval evidence.
- **Stop:** eval regressions on safety cases, unbounded cost or latency, missing provider data terms, or a side effect that cannot be authorized or rolled back.

## Example

A clinic booking site adds "Find your appointment" Q&A: retrieve only the signed-in patient's appointments, answer with structured fields, refuse medical advice, cite the source record, fall back to the appointments page on low confidence, log redacted metrics, and gate rescheduling behind confirmation and server-side authorization.

## Verification

- [ ] Eval set covers normal, adversarial, empty, long, and multilingual inputs; results are recorded.
- [ ] Prompt injection from retrieved content cannot change scope, leak secrets, or trigger tools.
- [ ] Output is schema-validated and safely rendered; side effects require authorization.
- [ ] Logs exclude secrets and personal data; cost, latency, and errors are measurable.
- [ ] Fallback and kill switch were tested; provider failure degrades cleanly.
- [ ] Data flow, consent, and provider terms are reviewed by privacy and security owners.

## Anti-patterns

- Dumping the whole site or database into the prompt "for context".
- Letting the model decide authorization, prices, or medical/legal outcomes.
- Shipping without an eval set, or with only cherry-picked demo prompts.
- Logging full prompts and responses that contain customer data.
- Adding a chat widget before defining the job it does better than existing UI.

Use [AI feature checklist](references/ai-feature-checklist.md) for model, retrieval, guardrail, eval, and cost checks.
