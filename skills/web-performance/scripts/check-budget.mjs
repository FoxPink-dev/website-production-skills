#!/usr/bin/env node
// Check a Lighthouse JSON report against performance budgets.
// Usage: node check-budget.mjs <lighthouse-report.json> [--budget budget.json] [--json]
// Exit codes: 0 = within budget, 1 = budget exceeded, 2 = usage or invalid input.
import { readFileSync } from 'node:fs';

const DEFAULT_BUDGET = { lcp_ms: 2500, cls: 0.1, tbt_ms: 200, total_bytes: 1600000 };
const METRICS = [
  { key: 'lcp_ms', audit: 'largest-contentful-paint', label: 'LCP', unit: 'ms' },
  { key: 'cls', audit: 'cumulative-layout-shift', label: 'CLS', unit: '' },
  { key: 'tbt_ms', audit: 'total-blocking-time', label: 'TBT', unit: 'ms' },
  { key: 'total_bytes', audit: 'total-byte-weight', label: 'Transfer size', unit: 'bytes' },
];

const HELP = `Check a Lighthouse JSON report against performance budgets.

Usage:
  node check-budget.mjs <lighthouse-report.json> [--budget budget.json] [--json]

Options:
  --budget <file>  JSON overrides for ${Object.keys(DEFAULT_BUDGET).join(', ')}
  --json           Print the result as JSON
  --help, -h       Show this help

Defaults: LCP 2500 ms, CLS 0.1, TBT 200 ms, transfer 1,600,000 bytes.
Exit codes: 0 within budget, 1 budget exceeded, 2 usage or invalid input.`;

function fail(message) {
  console.error(`Error: ${message}\n`);
  console.error(HELP);
  process.exit(2);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}

let reportPath = null;
let budgetPath = null;
let asJson = false;
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--json') asJson = true;
  else if (arg === '--budget') budgetPath = args[++i];
  else if (!arg.startsWith('--') && !reportPath) reportPath = arg;
  else fail(`unexpected argument: ${arg}`);
}
if (!reportPath) fail('provide a Lighthouse JSON report path.');

let report;
try {
  report = JSON.parse(readFileSync(reportPath, 'utf8'));
} catch (err) {
  fail(`cannot read or parse ${reportPath}: ${err.message}`);
}

let budget = { ...DEFAULT_BUDGET };
if (budgetPath) {
  let overrides;
  try {
    overrides = JSON.parse(readFileSync(budgetPath, 'utf8'));
  } catch (err) {
    fail(`cannot read or parse ${budgetPath}: ${err.message}`);
  }
  for (const key of Object.keys(overrides)) {
    if (!(key in DEFAULT_BUDGET)) fail(`unknown budget key "${key}"; use ${Object.keys(DEFAULT_BUDGET).join(', ')}.`);
    if (typeof overrides[key] !== 'number' || !Number.isFinite(overrides[key]) || overrides[key] < 0) fail(`budget "${key}" must be a non-negative number.`);
  }
  budget = { ...budget, ...overrides };
}

const audits = report.audits || {};
const rows = [];
let exceeded = 0;
let measured = 0;
for (const metric of METRICS) {
  const audit = audits[metric.audit];
  const value = audit && typeof audit.numericValue === 'number' ? audit.numericValue : null;
  const limit = budget[metric.key];
  if (value === null) {
    rows.push({ metric: metric.label, key: metric.key, value: null, limit, ok: null });
    continue;
  }
  measured++;
  const rounded = metric.unit === 'bytes' ? Math.round(value) : Math.round(value * 1000) / 1000;
  const ok = rounded <= limit;
  if (!ok) exceeded++;
  rows.push({ metric: metric.label, key: metric.key, value: rounded, limit, ok });
}

if (measured === 0) fail(`no recognized Lighthouse metrics in ${reportPath}; expected at least one of ${METRICS.map((m) => m.audit).join(', ')}.`);

if (asJson) {
  console.log(JSON.stringify({ report: reportPath, budget, exceeded, rows }, null, 2));
} else {
  console.log(`Performance budget: ${reportPath}`);
  for (const row of rows) {
    const shown = row.value === null ? 'not in report' : `${row.value}${row.key === 'cls' ? '' : row.key === 'total_bytes' ? ' bytes' : ' ms'}`;
    const status = row.ok === null ? 'skip' : row.ok ? 'ok' : 'OVER';
    console.log(`  ${row.metric.padEnd(14)} ${String(shown).padEnd(16)} budget ${row.limit}  [${status}]`);
  }
  console.log('');
  console.log(exceeded ? `${exceeded} metric(s) over budget.` : 'All measured metrics are within budget.');
}
process.exit(exceeded ? 1 : 0);
