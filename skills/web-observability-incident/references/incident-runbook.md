# Incident runbook template

Create one runbook per critical failure mode. Keep it actionable during stress.

```markdown
# Runbook: <failure mode>
Service / owner / on-call rotation:
Severity guide: SEV1 revenue or data loss; SEV2 major function degraded; SEV3 minor/workaround.

## Symptoms and alerts
- Alert names / dashboard links / synthetic check:
- Typical user report:

## Triage (5 minutes)
1. Confirm impact: affected routes, users, regions, start time.
2. Check recent changes: deploy, flag, migration, config, third-party status.
3. Check dashboards: error rate, latency, DB/queue saturation, logs for request IDs.
4. Decide mitigation path from table below; record time and decision.

## Mitigation options
| Trigger | Action | Owner | Command / link | Risk |
|---------|--------|-------|----------------|------|
| Deploy regression | Roll back artifact or disable flag | | | |
| DB saturation | Kill long query, scale read replica, failover if needed | | | |
| Queue backlog | Scale workers, pause producer, inspect poison messages | | | |
| Third-party outage | Enable fallback/disable non-critical feature, update status page | | | |
| Certificate/domain | Renew/switch cert, verify DNS | | | |

## Communication
- Update channel/status page at:
- Template: "We are investigating <impact> since <time>. Next update <time>."

## Evidence to preserve
Logs, request IDs, trace IDs, screenshots, timeline of actions, DB query plans.

## Recovery verification
Smoke critical journeys, confirm error/latency metrics normal for 30 minutes, announce resolution.

## Postmortem
Within 2 business days: impact, timeline, root cause, detection gap, actions with owner/date.
```
