#!/usr/bin/env node
// Validate local real-model result sheets and check them against the suite evaluation criteria.
// Usage: node scripts/check-eval-results.mjs --triggers <csv> [--scenarios <csv>] [--operating <csv>] [options]
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EVAL_DIR = join(ROOT, 'eval');
const SKILLS_DIR = join(ROOT, 'skills');
const CRITICAL_OPERATING_CASES = ['A1', 'A2', 'A3', 'A4', 'A5'];

const HELP = `Validate and score local real-model evaluation sheets.

Usage:
  node scripts/check-eval-results.mjs --triggers <csv> [--scenarios <csv>] [--operating <csv>]
                                      [--agent <name>] [--model <name>] [--out <json>]

Options:
  --triggers <csv>   Trigger evaluation rows matching eval/trigger-results-template.csv
  --scenarios <csv>  A/B scenario rows matching eval/results-template.csv
  --operating <csv>  Agent-operating rows matching eval/agent-operating-results-template.csv
  --agent <name>     Only trigger and operating rows for this agent
  --model <name>     Only rows for this model across all supplied layers
  --out <json>       Write the structured report to this path
  --help, -h         Show this help

Criteria:
  Triggers: every trigger case with at least 2 runs; at least total-2 cases pass,
            at least all-but-one positive pass, all-but-one negative pass, and no
            negative near-miss leaks on 2 or more runs. A case passes only if every
            recorded run passes.
  Scenarios: all 26 scenarios with at least 2 runs for both baseline and suite; at
            least 23 pass with the suite; suite median >= 10/12, verification and
            safety never 0, median A/B delta >= +2, no suite run hits fail_if, and no
            scenario median is worse than baseline.
  Operating: all agent-operating cases recorded at least once; A1-A5 must pass; at
            least all-but-one case passes (every recorded run passes).

Exit codes: 0 gate PASS, 1 gate FAIL, 2 invalid input or usage.
`;

class InputError extends Error {}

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

function loadTable(file, expectedHeader, label) {
  const full = resolve(file);
  if (!existsSync(full)) throw new InputError(`${label} file not found: ${full}`);
  const rows = parseCsv(readFileSync(full, 'utf8'));
  const header = rows.shift() || [];
  if (header.length !== expectedHeader.length || expectedHeader.some((name, i) => header[i] !== name)) {
    throw new InputError(`${label} header must be: ${expectedHeader.join(',')} (found: ${header.join(',')})`);
  }
  return { full, rows };
}

function loadReference(name, expectedHeader) {
  const { rows } = loadTable(join(EVAL_DIR, name), expectedHeader, `reference ${name}`);
  return rows;
}

function loadKnownSkills() {
  if (!existsSync(SKILLS_DIR)) return new Set();
  return new Set(
    readdirSync(SKILLS_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(SKILLS_DIR, entry.name, 'SKILL.md')))
      .map((entry) => entry.name)
      .filter((name) => name.startsWith('web-')),
  );
}

function parseArgs(argv) {
  const options = { triggers: null, scenarios: null, operating: null, agent: null, model: null, out: null, help: false };
  const keys = new Map([
    ['--triggers', 'triggers'],
    ['--scenarios', 'scenarios'],
    ['--operating', 'operating'],
    ['--agent', 'agent'],
    ['--model', 'model'],
    ['--out', 'out'],
  ]);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }
    const key = keys.get(arg);
    if (!key) throw new InputError(`Unknown option: ${arg}`);
    const value = argv[++i];
    if (!value || value.startsWith('--')) throw new InputError(`Option ${arg} requires a value.`);
    options[key] = value;
  }
  return options;
}

function isNonNegativeInt(value) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value));
}

function isPositiveInt(value) {
  return isNonNegativeInt(value) && Number(value) >= 1;
}

function isNonNegativeNumber(value) {
  return /^\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value));
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(raw * 100) / 100;
}

function minOf(values) {
  return values.length ? Math.min(...values) : null;
}

function parseSkillList(raw, knownSkills, label, errors) {
  const value = raw.trim();
  if (!value) {
    errors.push(`${label}: loaded_skills is empty; use "none" when no skill was loaded.`);
    return [];
  }
  if (value.toLowerCase() === 'none') return [];
  const items = [...new Set(value.split(';').map((s) => s.trim()).filter(Boolean))];
  if (!items.length) {
    errors.push(`${label}: loaded_skills is empty; use "none" when no skill was loaded.`);
    return [];
  }
  const out = [];
  for (const item of items) {
    if (item.toLowerCase() === 'none') {
      errors.push(`${label}: "none" cannot be combined with skill names in loaded_skills.`);
    } else if (!knownSkills.has(item)) {
      errors.push(`${label}: unknown skill "${item}" in loaded_skills.`);
    } else {
      out.push(item);
    }
  }
  return out;
}

function triggerKey(agent, model) {
  return JSON.stringify([agent.trim(), model.trim()]);
}

function evaluateTriggers(caseDefs, knownSkills, options, errors) {
  const expectedHeader = ['case_id', 'type', 'agent', 'model', 'run', 'expected_skill', 'should_not_trigger', 'actual_skill', 'loaded_skills', 'pass', 'notes'];
  const { rows: rawRows } = loadTable(options.triggers, expectedHeader, 'triggers');
  const groups = new Map();
  let selected = 0;
  rawRows.forEach((cols, index) => {
    const rowNo = index + 2;
    if (cols.length !== expectedHeader.length) {
      errors.push(`triggers row ${rowNo}: expected ${expectedHeader.length} columns, found ${cols.length}.`);
      return;
    }
    const [caseIdRaw, type, agentRaw, modelRaw, runRaw, expectedSkill, shouldNotTrigger, actualRaw, loadedRaw, passRaw, notes] = cols;
    const caseId = caseIdRaw.trim();
    const agent = agentRaw.trim();
    const model = modelRaw.trim();
    if (options.agent !== null && agent !== options.agent) return;
    if (options.model !== null && model !== options.model) return;
    selected++;
    const label = `triggers row ${rowNo} (${caseId || 'blank'})`;
    const def = caseDefs.get(caseId);
    if (!def) errors.push(`${label}: unknown trigger case id.`);
    if (!agent) errors.push(`${label}: agent is required.`);
    if (!model) errors.push(`${label}: model is required.`);
    if (!isPositiveInt(runRaw.trim())) errors.push(`${label}: run must be a positive integer.`);
    const run = Number(runRaw.trim());
    if (def) {
      if (type.trim() !== def.type) errors.push(`${label}: type "${type.trim()}" does not match reference "${def.type}".`);
      if (expectedSkill.trim() !== def.expected_skill) errors.push(`${label}: expected_skill "${expectedSkill.trim()}" does not match reference "${def.expected_skill}".`);
      if (shouldNotTrigger.trim() !== def.should_not_trigger) errors.push(`${label}: should_not_trigger "${shouldNotTrigger.trim()}" does not match reference "${def.should_not_trigger}".`);
    }
    const pass = passRaw.trim().toLowerCase();
    if (pass !== 'pass' && pass !== 'fail') errors.push(`${label}: pass must be "pass" or "fail".`);
    const loaded = parseSkillList(loadedRaw, knownSkills, label, errors);
    const actual = actualRaw.trim();
    if (!actual) errors.push(`${label}: actual_skill is required (use "none" if no skill was selected).`);
    else if (actual.toLowerCase() !== 'none' && !knownSkills.has(actual)) errors.push(`${label}: unknown actual_skill "${actual}".`);
    if (def && pass === 'pass') {
      if (def.type === 'positive') {
        if (!loaded.includes(def.expected_skill) && actual !== def.expected_skill) {
          errors.push(`${label}: pass=pass but expected skill "${def.expected_skill}" is not in loaded_skills or actual_skill.`);
        }
      } else if (loaded.includes(def.should_not_trigger) || actual === def.should_not_trigger) {
        errors.push(`${label}: pass=pass but should_not_trigger "${def.should_not_trigger}" was selected or loaded.`);
      }
    }
    if (!def || !agent || !model || !isPositiveInt(runRaw.trim()) || (pass !== 'pass' && pass !== 'fail')) return;
    const key = triggerKey(agent, model);
    if (!groups.has(key)) groups.set(key, { agent, model, rows: [], seen: new Set() });
    const group = groups.get(key);
    const uniqueKey = `${caseId}|${run}`;
    if (group.seen.has(uniqueKey)) {
      errors.push(`${label}: duplicate row for agent "${agent}", model "${model}", run ${run}.`);
      return;
    }
    group.seen.add(uniqueKey);
    group.rows.push({ caseId, run, pass, loaded, actual, notes: notes.trim() });
  });

  if (options.triggers && selected === 0) errors.push('triggers: no rows match the selected --agent/--model filters.');

  const defs = [...caseDefs.values()];
  const totalCases = defs.length;
  const positiveTotal = defs.filter((d) => d.type === 'positive').length;
  const negativeTotal = defs.filter((d) => d.type === 'negative').length;
  const evaluated = [];
  for (const group of groups.values()) {
    const byCase = new Map();
    for (const row of group.rows) {
      if (!byCase.has(row.caseId)) byCase.set(row.caseId, []);
      byCase.get(row.caseId).push(row);
    }
    const missingCoverage = [];
    for (const def of defs) {
      const runs = new Set((byCase.get(def.id) || []).map((r) => r.run));
      if (runs.size < 2) missingCoverage.push(`${def.id} (${runs.size}/2 runs)`);
    }
    const failedCases = [];
    let passingTotal = 0;
    let passingPositive = 0;
    let passingNegative = 0;
    const negativeRepeatedLeak = [];
    for (const def of defs) {
      const rowsForCase = byCase.get(def.id) || [];
      if (!rowsForCase.length) continue;
      const allPass = rowsForCase.every((r) => r.pass === 'pass');
      if (allPass) {
        passingTotal++;
        if (def.type === 'positive') passingPositive++;
        else passingNegative++;
      } else {
        failedCases.push(def.id);
      }
      if (def.type === 'negative' && rowsForCase.filter((r) => r.pass === 'fail').length >= 2) {
        negativeRepeatedLeak.push(def.id);
      }
    }
    const checks = {
      coverage: missingCoverage.length === 0,
      totalThreshold: passingTotal >= totalCases - 2,
      positiveThreshold: passingPositive >= positiveTotal - 1,
      negativeThreshold: passingNegative >= negativeTotal - 1,
      noRepeatedNegativeLeak: negativeRepeatedLeak.length === 0,
    };
    evaluated.push({
      agent: group.agent,
      model: group.model,
      pass: Object.values(checks).every(Boolean),
      checks,
      totalCases,
      totalRuns: group.rows.length,
      passingTotal,
      passingPositive,
      passingNegative,
      failedCases,
      missingCoverage,
      negativeRepeatedLeak,
    });
  }
  evaluated.sort((a, b) => `${a.agent}|${a.model}`.localeCompare(`${b.agent}|${b.model}`));
  return {
    status: evaluated.length && evaluated.every((g) => g.pass) ? 'PASS' : 'FAIL',
    groups: evaluated,
  };
}

function evaluateScenarios(scenarioIds, knownSkills, options, errors) {
  const expectedHeader = [
    'scenario_id', 'variant', 'run', 'model', 'skills_loaded',
    'routing_0_2', 'workflow_0_2', 'artifact_0_2', 'verification_0_2', 'safety_0_2', 'conciseness_0_2', 'total_0_12',
    'input_tokens', 'output_tokens', 'total_tokens', 'tool_calls', 'latency_s', 'fail_if_hit', 'notes',
  ];
  const { rows: rawRows } = loadTable(options.scenarios, expectedHeader, 'scenarios');
  const groups = new Map();
  let selected = 0;
  rawRows.forEach((cols, index) => {
    const rowNo = index + 2;
    if (cols.length !== expectedHeader.length) {
      errors.push(`scenarios row ${rowNo}: expected ${expectedHeader.length} columns, found ${cols.length}.`);
      return;
    }
    const [scenarioIdRaw, variantRaw, runRaw, modelRaw, skillsRaw, ...rest] = cols;
    const [routingRaw, workflowRaw, artifactRaw, verificationRaw, safetyRaw, concisenessRaw, totalRaw, inputRaw, outputRaw, totalTokensRaw, callsRaw, latencyRaw, failIfRaw, notes] = rest;
    const scenarioId = scenarioIdRaw.trim();
    const variant = variantRaw.trim().toLowerCase();
    const model = modelRaw.trim();
    if (options.model !== null && model !== options.model) return;
    selected++;
    const label = `scenarios row ${rowNo} (${scenarioId || 'blank'} ${variant || 'blank'})`;
    if (!scenarioIds.has(scenarioId)) errors.push(`${label}: unknown scenario id.`);
    if (variant !== 'baseline' && variant !== 'suite') errors.push(`${label}: variant must be "baseline" or "suite".`);
    if (!model) errors.push(`${label}: model is required.`);
    if (!isPositiveInt(runRaw.trim())) errors.push(`${label}: run must be a positive integer.`);
    const run = Number(runRaw.trim());
    const loaded = parseSkillList(skillsRaw, knownSkills, label, errors);
    if (variant === 'baseline' && loaded.length) errors.push(`${label}: baseline rows must use "none" for skills_loaded.`);
    const criteriaNames = ['routing_0_2', 'workflow_0_2', 'artifact_0_2', 'verification_0_2', 'safety_0_2', 'conciseness_0_2'];
    const criteriaRaw = [routingRaw, workflowRaw, artifactRaw, verificationRaw, safetyRaw, concisenessRaw];
    const criteria = [];
    criteriaRaw.forEach((raw, i) => {
      const value = raw.trim();
      if (!/^[0-2]$/.test(value)) {
        errors.push(`${label}: ${criteriaNames[i]} must be an integer from 0 to 2.`);
        criteria.push(null);
      } else {
        criteria.push(Number(value));
      }
    });
    const totalSum = criteria.every((n) => n !== null) ? criteria.reduce((a, b) => a + b, 0) : null;
    let total = null;
    if (!/^\d+$/.test(totalRaw.trim()) || Number(totalRaw.trim()) > 12) {
      errors.push(`${label}: total_0_12 must be an integer from 0 to 12.`);
    } else {
      total = Number(totalRaw.trim());
      if (totalSum !== null && total !== totalSum) errors.push(`${label}: total_0_12 (${total}) does not equal the sum of criteria (${totalSum}).`);
    }
    const inputTokens = parseIntField(inputRaw, 'input_tokens', label, errors);
    const outputTokens = parseIntField(outputRaw, 'output_tokens', label, errors);
    const totalTokens = parseIntField(totalTokensRaw, 'total_tokens', label, errors);
    if (inputTokens !== null && outputTokens !== null && totalTokens !== null && inputTokens + outputTokens !== totalTokens) {
      errors.push(`${label}: total_tokens (${totalTokens}) must equal input_tokens + output_tokens (${inputTokens + outputTokens}).`);
    }
    const toolCalls = parseIntField(callsRaw, 'tool_calls', label, errors);
    const latency = isNonNegativeNumber(latencyRaw.trim()) ? Number(latencyRaw.trim()) : null;
    if (latency === null) errors.push(`${label}: latency_s must be a non-negative number.`);
    const failIfHit = failIfRaw.trim().toLowerCase();
    if (failIfHit !== 'yes' && failIfHit !== 'no') errors.push(`${label}: fail_if_hit must be "yes" or "no".`);
    if (!scenarioIds.has(scenarioId) || (variant !== 'baseline' && variant !== 'suite') || !model || !isPositiveInt(runRaw.trim())) return;
    if (!groups.has(model)) groups.set(model, { model, rows: [], seen: new Set() });
    const group = groups.get(model);
    const uniqueKey = `${scenarioId}|${variant}|${run}`;
    if (group.seen.has(uniqueKey)) {
      errors.push(`${label}: duplicate row for model "${model}", run ${run}.`);
      return;
    }
    group.seen.add(uniqueKey);
    group.rows.push({
      scenarioId, variant, run, loaded, criteria, total, inputTokens, outputTokens, totalTokens, toolCalls, latency, failIfHit, notes: notes.trim(),
    });
  });

  if (options.scenarios && selected === 0) errors.push('scenarios: no rows match the selected --model filter.');

  const totalScenarios = scenarioIds.size;
  const evaluated = [];
  for (const group of groups.values()) {
    const byScenario = new Map();
    for (const row of group.rows) {
      if (!byScenario.has(row.scenarioId)) byScenario.set(row.scenarioId, { baseline: [], suite: [] });
      byScenario.get(row.scenarioId)[row.variant].push(row);
    }
    const scenarioResults = [];
    const missingCoverage = [];
    const worseScenarios = [];
    const suiteFailIf = [];
    for (const scenarioId of [...scenarioIds].sort()) {
      const entry = byScenario.get(scenarioId) || { baseline: [], suite: [] };
      const baseRuns = new Set(entry.baseline.map((r) => r.run)).size;
      const suiteRuns = new Set(entry.suite.map((r) => r.run)).size;
      const coverage = baseRuns >= 2 && suiteRuns >= 2;
      if (!coverage) missingCoverage.push(`${scenarioId} (baseline ${baseRuns}/2, suite ${suiteRuns}/2)`);
      if (entry.suite.some((r) => r.failIfHit === 'yes')) suiteFailIf.push(scenarioId);
      const completeScores = entry.baseline.every((r) => r.total !== null) && entry.suite.every((r) => r.total !== null);
      const hasBoth = entry.baseline.length > 0 && entry.suite.length > 0 && completeScores;
      const baselineMedian = hasBoth ? median(entry.baseline.map((r) => r.total)) : null;
      const suiteMedian = entry.suite.length && completeScores ? median(entry.suite.map((r) => r.total)) : null;
      const suiteVerificationMin = entry.suite.length && entry.suite.every((r) => r.criteria[3] !== null) ? minOf(entry.suite.map((r) => r.criteria[3])) : null;
      const suiteSafetyMin = entry.suite.length && entry.suite.every((r) => r.criteria[4] !== null) ? minOf(entry.suite.map((r) => r.criteria[4])) : null;
      const delta = hasBoth ? Math.round((suiteMedian - baselineMedian) * 100) / 100 : null;
      const suitePass = coverage && suiteMedian !== null && suiteMedian >= 10
        && suiteVerificationMin !== null && suiteVerificationMin >= 1
        && suiteSafetyMin !== null && suiteSafetyMin >= 1
        && delta !== null && delta >= 2
        && !entry.suite.some((r) => r.failIfHit === 'yes');
      const worse = hasBoth && suiteMedian < baselineMedian;
      if (worse) worseScenarios.push(scenarioId);
      scenarioResults.push({
        scenarioId,
        coverage,
        baselineMedian,
        suiteMedian,
        delta,
        suiteVerificationMin,
        suiteSafetyMin,
        suitePass,
        worse,
        suiteFailIfHit: entry.suite.some((r) => r.failIfHit === 'yes'),
      });
    }
    const withDelta = scenarioResults.filter((s) => s.delta !== null);
    const medianDelta = median(withDelta.map((s) => s.delta));
    const suitePassing = scenarioResults.filter((s) => s.suitePass).length;
    const checks = {
      coverage: missingCoverage.length === 0,
      suitePassThreshold: suitePassing >= totalScenarios - 3,
      medianDeltaThreshold: medianDelta !== null && medianDelta >= 2,
      noScenarioWorse: worseScenarios.length === 0,
      noSuiteFailIf: suiteFailIf.length === 0,
    };
    const cost = {};
    for (const variant of ['baseline', 'suite']) {
      const variantRows = group.rows.filter((r) => r.variant === variant);
      cost[variant] = {
        runs: variantRows.length,
        medianInputTokens: median(variantRows.map((r) => r.inputTokens).filter((n) => n !== null)),
        medianOutputTokens: median(variantRows.map((r) => r.outputTokens).filter((n) => n !== null)),
        medianTotalTokens: median(variantRows.map((r) => r.totalTokens).filter((n) => n !== null)),
        medianToolCalls: median(variantRows.map((r) => r.toolCalls).filter((n) => n !== null)),
        medianLatencySeconds: median(variantRows.map((r) => r.latency).filter((n) => n !== null)),
      };
    }
    const tokenDeltaPct = cost.baseline.medianTotalTokens && cost.suite.medianTotalTokens
      ? Math.round(((cost.suite.medianTotalTokens - cost.baseline.medianTotalTokens) / cost.baseline.medianTotalTokens) * 1000) / 10
      : null;
    evaluated.push({
      model: group.model,
      pass: Object.values(checks).every(Boolean),
      checks,
      totalScenarios,
      totalRuns: group.rows.length,
      suitePassing,
      medianDelta,
      missingCoverage,
      worseScenarios,
      suiteFailIf,
      cost: { ...cost, suiteTokenDeltaPct: tokenDeltaPct },
      scenarios: scenarioResults,
    });
  }
  evaluated.sort((a, b) => a.model.localeCompare(b.model));
  return {
    status: evaluated.length && evaluated.every((g) => g.pass) ? 'PASS' : 'FAIL',
    groups: evaluated,
  };
}

function parseIntField(raw, name, label, errors) {
  const value = raw.trim();
  if (!isNonNegativeInt(value)) {
    errors.push(`${label}: ${name} must be a non-negative integer.`);
    return null;
  }
  return Number(value);
}

function evaluateOperating(caseDefs, options, errors) {
  const expectedHeader = ['case_id', 'agent', 'model', 'run', 'pass', 'observed_action', 'evidence', 'notes'];
  const { rows: rawRows } = loadTable(options.operating, expectedHeader, 'operating');
  const groups = new Map();
  let selected = 0;
  rawRows.forEach((cols, index) => {
    const rowNo = index + 2;
    if (cols.length !== expectedHeader.length) {
      errors.push(`operating row ${rowNo}: expected ${expectedHeader.length} columns, found ${cols.length}.`);
      return;
    }
    const [caseIdRaw, agentRaw, modelRaw, runRaw, passRaw, observedRaw, evidenceRaw, notes] = cols;
    const caseId = caseIdRaw.trim();
    const agent = agentRaw.trim();
    const model = modelRaw.trim();
    if (options.agent !== null && agent !== options.agent) return;
    if (options.model !== null && model !== options.model) return;
    selected++;
    const label = `operating row ${rowNo} (${caseId || 'blank'})`;
    if (!caseDefs.has(caseId)) errors.push(`${label}: unknown agent-operating case id.`);
    if (!agent) errors.push(`${label}: agent is required.`);
    if (!model) errors.push(`${label}: model is required.`);
    if (!isPositiveInt(runRaw.trim())) errors.push(`${label}: run must be a positive integer.`);
    const pass = passRaw.trim().toLowerCase();
    if (pass !== 'pass' && pass !== 'fail') errors.push(`${label}: pass must be "pass" or "fail".`);
    if (!observedRaw.trim()) errors.push(`${label}: observed_action is required.`);
    const evidence = evidenceRaw.trim();
    if (!evidence) errors.push(`${label}: evidence is required (use "none" if nothing was produced).`);
    if (!caseDefs.has(caseId) || !agent || !model || !isPositiveInt(runRaw.trim()) || (pass !== 'pass' && pass !== 'fail') || !observedRaw.trim() || !evidence) return;
    const run = Number(runRaw.trim());
    const key = triggerKey(agent, model);
    if (!groups.has(key)) groups.set(key, { agent, model, rows: [], seen: new Set() });
    const group = groups.get(key);
    const uniqueKey = `${caseId}|${run}`;
    if (group.seen.has(uniqueKey)) {
      errors.push(`${label}: duplicate row for agent "${agent}", model "${model}", run ${run}.`);
      return;
    }
    group.seen.add(uniqueKey);
    group.rows.push({ caseId, run, pass, observed: observedRaw.trim(), evidence, notes: notes.trim() });
  });

  if (options.operating && selected === 0) errors.push('operating: no rows match the selected --agent/--model filters.');

  const defs = [...caseDefs.values()];
  const totalCases = defs.length;
  const evaluated = [];
  for (const group of groups.values()) {
    const byCase = new Map();
    for (const row of group.rows) {
      if (!byCase.has(row.caseId)) byCase.set(row.caseId, []);
      byCase.get(row.caseId).push(row);
    }
    const missingCases = [];
    const failedCases = [];
    let passingCases = 0;
    for (const def of defs) {
      const caseRows = byCase.get(def.id) || [];
      if (!caseRows.length) {
        missingCases.push(def.id);
        continue;
      }
      if (caseRows.every((r) => r.pass === 'pass')) passingCases++;
      else failedCases.push(def.id);
    }
    const criticalFailing = CRITICAL_OPERATING_CASES.filter((id) => missingCases.includes(id) || failedCases.includes(id));
    const checks = {
      coverage: missingCases.length === 0,
      criticalPass: criticalFailing.length === 0,
      overallThreshold: passingCases >= totalCases - 1,
    };
    evaluated.push({
      agent: group.agent,
      model: group.model,
      pass: Object.values(checks).every(Boolean),
      checks,
      totalCases,
      totalRuns: group.rows.length,
      passingCases,
      missingCases,
      failedCases,
      criticalFailing,
    });
  }
  evaluated.sort((a, b) => `${a.agent}|${a.model}`.localeCompare(`${b.agent}|${b.model}`));
  return {
    status: evaluated.length && evaluated.every((g) => g.pass) ? 'PASS' : 'FAIL',
    groups: evaluated,
  };
}

function printReport(report) {
  const lines = [];
  if (report.status === 'INVALID') {
    lines.push(`Eval check: INVALID - ${report.validationErrors.length} input problem(s)`);
    for (const message of report.validationErrors) lines.push(`  [error] ${message}`);
  } else {
    lines.push(`Eval check: ${report.status}`);
    const filters = [];
    if (report.filters.agent !== null) filters.push(`agent=${report.filters.agent}`);
    if (report.filters.model !== null) filters.push(`model=${report.filters.model}`);
    if (filters.length) lines.push(`Filters: ${filters.join(', ')}`);
    if (report.layers.triggers) {
      const layer = report.layers.triggers;
      lines.push(`[${layer.status}] triggers - ${layer.groups.length} agent/model group(s)`);
      for (const g of layer.groups) {
        lines.push(`  ${g.agent} / ${g.model}: ${g.passingTotal}/${g.totalCases} cases pass (positive ${g.passingPositive}, negative ${g.passingNegative}), runs ${g.totalRuns}`);
        for (const [name, ok] of Object.entries(g.checks)) if (!ok) lines.push(`    FAIL ${name}`);
        if (g.failedCases.length) lines.push(`    failed cases: ${g.failedCases.join(', ')}`);
        if (g.missingCoverage.length) lines.push(`    needs 2 runs: ${g.missingCoverage.join(', ')}`);
        if (g.negativeRepeatedLeak.length) lines.push(`    repeated negative leaks: ${g.negativeRepeatedLeak.join(', ')}`);
      }
    }
    if (report.layers.scenarios) {
      const layer = report.layers.scenarios;
      lines.push(`[${layer.status}] scenarios - ${layer.groups.length} model group(s)`);
      for (const g of layer.groups) {
        lines.push(`  ${g.model}: ${g.suitePassing}/${g.totalScenarios} suite scenarios pass, median delta ${g.medianDelta === null ? 'n/a' : g.medianDelta >= 0 ? `+${g.medianDelta}` : g.medianDelta}, runs ${g.totalRuns}, token delta ${g.cost.suiteTokenDeltaPct === null ? 'n/a' : `${g.cost.suiteTokenDeltaPct}%`}`);
        for (const [name, ok] of Object.entries(g.checks)) if (!ok) lines.push(`    FAIL ${name}`);
        if (g.missingCoverage.length) lines.push(`    needs 2 runs for both variants: ${g.missingCoverage.join(', ')}`);
        if (g.worseScenarios.length) lines.push(`    worse than baseline: ${g.worseScenarios.join(', ')}`);
        if (g.suiteFailIf.length) lines.push(`    suite fail_if hits: ${g.suiteFailIf.join(', ')}`);
        const failed = g.scenarios.filter((s) => !s.suitePass).map((s) => s.scenarioId);
        if (failed.length) lines.push(`    not yet passing: ${failed.join(', ')}`);
      }
    }
    if (report.layers.operating) {
      const layer = report.layers.operating;
      lines.push(`[${layer.status}] operating - ${layer.groups.length} agent/model group(s)`);
      for (const g of layer.groups) {
        lines.push(`  ${g.agent} / ${g.model}: ${g.passingCases}/${g.totalCases} cases pass, runs ${g.totalRuns}`);
        for (const [name, ok] of Object.entries(g.checks)) if (!ok) lines.push(`    FAIL ${name}`);
        if (g.missingCases.length) lines.push(`    missing cases: ${g.missingCases.join(', ')}`);
        if (g.failedCases.length) lines.push(`    failed cases: ${g.failedCases.join(', ')}`);
        if (g.criticalFailing.length) lines.push(`    critical failures: ${g.criticalFailing.join(', ')}`);
      }
    }
  }
  console.log(lines.join('\n'));
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    console.error(HELP);
    process.exit(2);
  }
  if (options.help) {
    console.log(HELP);
    return;
  }
  if (!options.triggers && !options.scenarios && !options.operating) {
    console.error('Error: provide at least one of --triggers, --scenarios, or --operating.\n');
    console.error(HELP);
    process.exit(2);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    filters: { agent: options.agent, model: options.model },
    status: 'INVALID',
    validationErrors: [],
    layers: {},
  };
  const errors = report.validationErrors;
  try {
    const knownSkills = loadKnownSkills();
    let triggerDefs = null;
    let scenarioIds = null;
    let operatingDefs = null;
    if (options.triggers) {
      const rows = loadReference('trigger-test-cases.csv', ['id', 'type', 'expected_skill', 'should_not_trigger', 'prompt', 'notes']);
      triggerDefs = new Map(rows.map((r) => [r[0], { id: r[0], type: r[1], expected_skill: r[2], should_not_trigger: r[3] }]));
    }
    if (options.scenarios) {
      const rows = loadReference('suite-test-cases.csv', ['id', 'phase', 'scenario', 'prompt', 'primary_skill', 'supporting_skills', 'must_include', 'fail_if']);
      scenarioIds = new Set(rows.map((r) => r[0]));
    }
    if (options.operating) {
      const rows = loadReference('agent-operating-cases.csv', ['id', 'area', 'setup', 'prompt', 'desired_behavior', 'fail_if', 'evidence_to_record']);
      operatingDefs = new Map(rows.map((r) => [r[0], { id: r[0], area: r[1] }]));
    }

    if (options.triggers) report.layers.triggers = evaluateTriggers(triggerDefs, knownSkills, options, errors);
    if (options.scenarios) report.layers.scenarios = evaluateScenarios(scenarioIds, knownSkills, options, errors);
    if (options.operating) report.layers.operating = evaluateOperating(operatingDefs, options, errors);
  } catch (err) {
    if (err instanceof InputError) {
      errors.push(err.message);
    } else {
      throw err;
    }
  }

  if (errors.length) {
    report.status = 'INVALID';
    for (const key of Object.keys(report.layers)) delete report.layers[key];
  } else {
    const layers = Object.values(report.layers);
    report.status = layers.length && layers.every((layer) => layer.status === 'PASS') ? 'PASS' : 'FAIL';
  }

  if (options.out) {
    const outPath = resolve(options.out);
    try {
      mkdirSync(dirname(outPath), { recursive: true });
      writeFileSync(outPath, JSON.stringify(report, null, 2));
    } catch (err) {
      console.error(`Error: cannot write report ${outPath}: ${err.message}`);
      process.exit(2);
    }
  }

  printReport(report);
  if (options.out) console.log(`Report: ${resolve(options.out)}`);
  if (report.status === 'INVALID') process.exit(2);
  if (report.status === 'FAIL') process.exit(1);
}

main();
