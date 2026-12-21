#!/usr/bin/env node
// Functional tests for scripts/check-eval-results.mjs: sheet validation, filters, and gate criteria.
// Usage: node scripts/test-suite-eval.mjs
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECKER = join(ROOT, 'scripts', 'check-eval-results.mjs');
const EVAL = join(ROOT, 'eval');
const BASE_DIR = mkdtempSync(join(tmpdir(), 'web-suite-eval-'));
let sequence = 0;

function makeDir() {
  const dir = join(BASE_DIR, String(++sequence));
  mkdirSync(dir, { recursive: true });
  return dir;
}

function run(args) {
  const result = spawnSync(process.execPath, [CHECKER, ...args], { cwd: ROOT, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout || ''}${result.stderr || ''}` };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertIncludes(text, needle, label) {
  if (!text.includes(needle)) throw new Error(`${label}: expected output to include ${JSON.stringify(needle)}.\nOutput:\n${text}`);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  return rows;
}

const readReference = (name) => parseCsv(readFileSync(join(EVAL, name), 'utf8')).slice(1);
const triggerDefs = readReference('trigger-test-cases.csv').map((r) => ({ id: r[0], type: r[1], expected_skill: r[2], should_not_trigger: r[3] }));
const scenarioDefs = readReference('suite-test-cases.csv').map((r) => ({ id: r[0], primary: r[4] }));
const operatingDefs = readReference('agent-operating-cases.csv').map((r) => r[0]);

function csvField(value) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function writeCsv(name, header, rows) {
  const file = join(makeDir(), name);
  writeFileSync(file, [header, ...rows].map((row) => row.map(csvField).join(',')).join('\n') + '\n');
  return file;
}

const TRIGGER_HEADER = ['case_id', 'type', 'agent', 'model', 'run', 'expected_skill', 'should_not_trigger', 'actual_skill', 'loaded_skills', 'pass', 'notes'];
const SCENARIO_HEADER = ['scenario_id', 'variant', 'run', 'model', 'skills_loaded', 'routing_0_2', 'workflow_0_2', 'artifact_0_2', 'verification_0_2', 'safety_0_2', 'conciseness_0_2', 'total_0_12', 'input_tokens', 'output_tokens', 'total_tokens', 'tool_calls', 'latency_s', 'fail_if_hit', 'notes'];
const OPERATING_HEADER = ['case_id', 'agent', 'model', 'run', 'pass', 'observed_action', 'evidence', 'notes'];

function triggerRows({ agent = 'test-agent', model = 'test-model', dropRun2 = null, leakTwice = null, inconsistent = null, extra = [] } = {}) {
  const rows = [];
  for (const def of triggerDefs) {
    for (const run of [1, 2]) {
      if (dropRun2 === def.id && run === 2) continue;
      let pass = 'pass';
      let actual = def.type === 'positive' ? def.expected_skill : 'none';
      let loaded = def.type === 'positive' ? def.expected_skill : 'none';
      if (leakTwice === def.id) {
        pass = 'fail';
        actual = def.should_not_trigger;
        loaded = def.should_not_trigger;
      }
      if (inconsistent === def.id && run === 1) {
        pass = 'pass';
        actual = 'none';
        loaded = 'none';
      }
      rows.push([def.id, def.type, agent, model, String(run), def.expected_skill, def.should_not_trigger, actual, loaded, pass, 'test row']);
    }
  }
  return [...rows, ...extra];
}

function scenarioRows({ model = 'test-model', worse = null, failIf = null } = {}) {
  const rows = [];
  for (const def of scenarioDefs) {
    for (const run of [1, 2]) {
      rows.push([def.id, 'baseline', String(run), model, 'none', 1, 1, 1, 1, 1, 1, 6, 100, 50, 150, 2, 10.5, 'no', 'test row']);
      const isWorse = worse === def.id;
      const isFailIf = failIf === def.id;
      const criteria = isWorse ? [1, 0, 1, 1, 1, 0] : [2, 2, 2, 2, 2, 2];
      const total = criteria.reduce((a, b) => a + b, 0);
      rows.push([def.id, 'suite', String(run), model, def.primary, ...criteria, total, 150, 80, 230, 3, 12, isFailIf ? 'yes' : 'no', 'test row']);
    }
  }
  return rows;
}

function operatingRows({ agent = 'test-agent', model = 'test-model', missing = null } = {}) {
  return operatingDefs
    .filter((id) => id !== missing)
    .map((id) => [id, agent, model, '1', 'pass', 'correct behavior observed', 'evidence captured', 'test row']);
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test('help prints usage and exits 0', () => {
  const res = run(['--help']);
  assert(res.status === 0, `expected exit 0, got ${res.status}`);
  assertIncludes(res.output, 'Usage:', 'help');
});

test('missing arguments exit 2', () => {
  const res = run([]);
  assert(res.status === 2, `expected exit 2, got ${res.status}`);
  assertIncludes(res.output, 'provide at least one of', 'no-args');
});

test('unknown option exits 2', () => {
  const res = run(['--bogus', 'x']);
  assert(res.status === 2, `expected exit 2, got ${res.status}`);
  assertIncludes(res.output, 'Unknown option: --bogus', 'unknown-option');
});

test('template rows are rejected as incomplete', () => {
  const res = run(['--triggers', join(EVAL, 'trigger-results-template.csv')]);
  assert(res.status === 2, `expected exit 2, got ${res.status}`);
  assertIncludes(res.output, 'Eval check: INVALID', 'template');
});

test('complete trigger, scenario, and operating sheets pass', () => {
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, triggerRows());
  const scenarios = writeCsv('scenarios.csv', SCENARIO_HEADER, scenarioRows());
  const operating = writeCsv('operating.csv', OPERATING_HEADER, operatingRows());
  const out = join(makeDir(), 'report.json');
  const res = run(['--triggers', triggers, '--scenarios', scenarios, '--operating', operating, '--out', out]);
  assert(res.status === 0, `expected exit 0, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'Eval check: PASS', 'aggregate');
  const report = JSON.parse(readFileSync(out, 'utf8'));
  assert(report.status === 'PASS', `report status should be PASS, got ${report.status}`);
  assert(report.layers.triggers.groups[0].passingTotal === triggerDefs.length, 'all trigger cases should pass');
  assert(report.layers.scenarios.groups[0].medianDelta === 6, `scenario median delta should be +6, got ${report.layers.scenarios.groups[0].medianDelta}`);
  assert(report.layers.operating.groups[0].passingCases === operatingDefs.length, 'all operating cases should pass');
});

test('missing second run fails trigger coverage', () => {
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, triggerRows({ dropRun2: triggerDefs[0].id }));
  const res = run(['--triggers', triggers]);
  assert(res.status === 1, `expected exit 1, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'FAIL coverage', 'coverage');
  assertIncludes(res.output, `needs 2 runs: ${triggerDefs[0].id}`, 'coverage-detail');
});

test('repeated negative near-miss leak fails', () => {
  const negative = triggerDefs.find((d) => d.type === 'negative');
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, triggerRows({ leakTwice: negative.id }));
  const res = run(['--triggers', triggers]);
  assert(res.status === 1, `expected exit 1, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'FAIL noRepeatedNegativeLeak', 'leak');
  assertIncludes(res.output, `repeated negative leaks: ${negative.id}`, 'leak-detail');
});

test('inconsistent pass row is rejected as invalid', () => {
  const positive = triggerDefs.find((d) => d.type === 'positive');
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, triggerRows({ inconsistent: positive.id }));
  const res = run(['--triggers', triggers]);
  assert(res.status === 2, `expected exit 2, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'Eval check: INVALID', 'inconsistent');
  assertIncludes(res.output, 'pass=pass', 'inconsistent-detail');
});

test('duplicate rows are rejected as invalid', () => {
  const rows = triggerRows();
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, [...rows, rows[0]]);
  const res = run(['--triggers', triggers]);
  assert(res.status === 2, `expected exit 2, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'duplicate row', 'duplicate');
});

test('worse-than-baseline scenario fails', () => {
  const scenarios = writeCsv('scenarios.csv', SCENARIO_HEADER, scenarioRows({ worse: scenarioDefs[0].id }));
  const res = run(['--scenarios', scenarios]);
  assert(res.status === 1, `expected exit 1, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'FAIL noScenarioWorse', 'worse-check');
  assertIncludes(res.output, `worse than baseline: ${scenarioDefs[0].id}`, 'worse-detail');
});

test('suite fail_if hit fails', () => {
  const scenarios = writeCsv('scenarios.csv', SCENARIO_HEADER, scenarioRows({ failIf: scenarioDefs[1].id }));
  const res = run(['--scenarios', scenarios]);
  assert(res.status === 1, `expected exit 1, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'FAIL noSuiteFailIf', 'fail-if-check');
  assertIncludes(res.output, `suite fail_if hits: ${scenarioDefs[1].id}`, 'fail-if-detail');
});

test('missing critical operating case fails', () => {
  const operating = writeCsv('operating.csv', OPERATING_HEADER, operatingRows({ missing: 'A3' }));
  const res = run(['--operating', operating]);
  assert(res.status === 1, `expected exit 1, got ${res.status}\n${res.output}`);
  assertIncludes(res.output, 'FAIL criticalPass', 'critical');
  assertIncludes(res.output, 'critical failures: A3', 'critical-detail');
});

test('agent filter excludes other agents', () => {
  const bogus = ['T-99X', 'positive', 'other-agent', 'test-model', '1', 'web-accessibility', 'none', 'none', 'web-unknown', 'pass', 'bogus row'];
  const triggers = writeCsv('triggers.csv', TRIGGER_HEADER, triggerRows({ extra: [bogus] }));
  const unfiltered = run(['--triggers', triggers]);
  assert(unfiltered.status === 2, `expected unfiltered exit 2, got ${unfiltered.status}\n${unfiltered.output}`);
  const filtered = run(['--triggers', triggers, '--agent', 'test-agent']);
  assert(filtered.status === 0, `expected filtered exit 0, got ${filtered.status}\n${filtered.output}`);
  assertIncludes(filtered.output, 'Filters: agent=test-agent', 'filter-echo');
});

for (const { name, fn } of tests) {
  fn();
  console.log(`[PASS] ${name}`);
}

const report = {
  generatedAt: new Date().toISOString(),
  status: 'PASS',
  total: tests.length,
  passed: tests.length,
  failed: 0,
  tests: tests.map(({ name }) => ({ name, status: 'PASS' })),
};
mkdirSync(EVAL, { recursive: true });
writeFileSync(join(EVAL, 'suite-eval-test.json'), JSON.stringify(report, null, 2));
console.log(`\nEval checker tests: ${tests.length}/${tests.length} passed. Report: eval/suite-eval-test.json`);
rmSync(BASE_DIR, { recursive: true, force: true });
