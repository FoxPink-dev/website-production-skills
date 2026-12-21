---
name: web-observability-incident
description: Use when instrumenting logs, metrics, traces, alerts/SLOs, writing runbooks, or handling production incidents. Skip for deployment automation or pre-launch performance tuning.
license: MIT
---

# Observability and Incident Response

See production failures early, diagnose them from evidence, restore service quickly, and prevent repeats.

## Workflow

1. Instrument signals:
   - Structured logs with timestamp, level, service, request/trace ID, route, status, latency; never log secrets/tokens/passwords or unnecessary PII.
   - Metrics for traffic, errors, latency percentiles, saturation (CPU/memory/DB/queue), plus business signals (booking success, payment failure).
   - Distributed traces across frontend/API/DB/third parties where supported.
   - Frontend real-user monitoring for JS errors, failed requests, and Core Web Vitals.
2. Define SLOs and actionable alerts: availability/latency/error-rate targets, synthetic checks for critical journeys, and alerts with thresholds, runbook link, and owner. Avoid noisy alerts that nobody can act on.
3. Build dashboards: service overview (traffic, 5xx, p95 latency, saturation, dependencies) and user-journey view (search, booking, payment). Show deploy/flag annotations.
4. Health checks: liveness (process alive), readiness (can serve traffic, dependencies reachable), and startup checks. Fail gracefully and avoid cascading retries.
5. Prepare incident process: severity levels, incident commander, communication channel/status updates, timeline log, and escalation contacts.
6. Handle an incident: mitigate first (rollback, disable flag, failover, scale), then diagnose. Preserve logs/evidence before restarting/deleting. Communicate impact and next update time. Escalate for security/data incidents to `web-application-security` / `web-privacy-compliance`.
7. Write and test runbooks for top failure modes: deploy regression, elevated 5xx, database down/slow, queue backlog, payment/email provider outage, certificate/domain expiry, CDN/cache issue.
8. Run a blameless postmortem: impact, timeline, detection gap, contributing causes, what went well, actions with owners/dates. Verify actions and add regression tests/monitors.

## Output, Handoff, and Stop

- **Output:** SLIs and SLOs, alerts, dashboards, runbooks, incident timeline, and owned postmortem actions.
- **Handoff:** live signals and runbooks to `web-devops-deployment`, `web-maintenance-handover`, and `web-release-gates`.
- **Stop:** for user-impacting incidents, mitigate and declare first; do not proceed while alerts lack an owner, logs expose secrets or personal data, or a high-severity action has no owner.

## Example

Checkout 5xx spikes after a release. The on-call checks the dashboard, sees errors start at deploy time, disables the new checkout flag (mitigation), confirms success rate recovers, preserves logs, then investigates a null field in the pricing payload. Fix adds validation plus a contract test and an alert on checkout success rate.

## Verification

- [ ] Logs are structured with request ID; no secrets/PII; retention defined.
- [ ] Metrics cover service health, dependencies, and key business journeys.
- [ ] Alerts are tested and link to an owner/runbook; synthetic check exists.
- [ ] Health/readiness endpoints reflect real dependency state.
- [ ] Runbooks exist and were rehearsed for top failure modes.
- [ ] Incident process, severity, and contacts are documented.
- [ ] Postmortem actions have owners/dates and are verified.

## Anti-patterns

- Only discovering outages from customer messages.
- Logging full request bodies/tokens or sensitive data.
- Alerts without a runbook or an actionable threshold.
- Restarting/deleting evidence before understanding the failure.
- Blaming individuals instead of fixing systems and detection gaps.

Use [incident runbook template](references/incident-runbook.md) to standardize response.
