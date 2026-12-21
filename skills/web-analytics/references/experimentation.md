# Experimentation and A/B Testing

Use when deciding a change with measured impact: pricing, copy, layout, funnel steps, algorithms, or feature defaults. Pair with `web-analytics` for events and `web-privacy-compliance` for consent.

## Before you build

- Write a hypothesis: "Changing X for audience Y will move metric Z by at least D% because R".
- Name one primary metric, secondary metrics, and guardrails (errors, latency, revenue, accessibility, support contacts).
- State the decision rule up front: ship if the primary metric improves by at least D% with no guardrail regression; otherwise revert.
- Check the cost of the experiment against its expected value. Do not test things you cannot change based on the result.

## Design

- Choose one change per experiment. Bundled changes make results unactionable.
- Define the randomization unit (user, session, or account) and keep assignment sticky across visits and devices when possible.
- Compute sample size from baseline rate, minimum detectable effect, power (80%), and alpha (5%). Use a calculator or the analytics platform's tool.
- Run at least one to two full business cycles, not a fixed "two weeks". Stop rules must be decided before launch.
- Pre-register segments. Post-hoc segments are exploration, labeled as such.
- Do not run overlapping experiments on the same surface without checking interaction effects.

## Implementation

- Use a feature flag or experimentation service; prefer server-side assignment for anything involving auth, money, or SEO-sensitive content.
- Log exposure when the user actually sees the variant, not when they hit the page.
- Avoid flicker: decide the variant before rendering, or accept a visible tradeoff.
- Keep both variants functional, accessible, and fast. A slower variant confounds the result.
- Gate tracking on consent and never send personal data in experiment properties.

## Analysis

- Check assignment health: sample ratio mismatch (for example 50/50 expected, 47/53 observed with enough volume means a bug).
- Analyze by intention-to-treat; do not drop users after assignment.
- Report confidence intervals and absolute effects, not only relative lift. Distinguish statistical from practical significance.
- Watch novelty effects, seasonality, and regressions in guardrails. A primary win with a guardrail loss is a no-ship until explained.
- Record the result even when flat or negative. The archive prevents rerunning settled questions.

## Governance

- Keep a registry: id, owner, hypothesis, variants, metrics, dates, status, decision.
- Automate a stop if a guardrail breaches (error rate, p95 latency, revenue, a11y failures).
- After a decision, clean up flags and dead variants promptly.
- Respect consent, privacy, and fairness: no dark-pattern tests that harm users, and no experiments on vulnerable groups without review.

## Verification

- [ ] Hypothesis, primary metric, MDE, and decision rule are written before launch.
- [ ] Sample size and duration are justified.
- [ ] Assignment is sticky and exposure logging is verified.
- [ ] Sample ratio mismatch check passes.
- [ ] Guardrails are monitored with an automatic stop.
- [ ] Results are archived with the decision, including flat outcomes.

## Anti-patterns

- Peeking daily and stopping at the first significant result.
- Changing the metric after seeing the data.
- Testing five things at once and attributing the result to one.
- Claiming a win from a 2% lift with a wide confidence interval.
- Ignoring a slower variant or a guardrail regression.
- Running a test without consent or with personal data in properties.
