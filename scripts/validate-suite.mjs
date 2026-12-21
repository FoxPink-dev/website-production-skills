#!/usr/bin/env node
// Static quality audit for the original website production skill suite.
// Usage: node scripts/validate-suite.mjs [skills-dir] [out-json]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_DIR = resolve(process.argv[2] || join(ROOT, 'skills'));
const OUT_FILE = resolve(process.argv[3] || join(ROOT, 'eval', 'suite-audit.json'));

const PHASES = [
  { id: 'plan', label: 'Plan and architecture', skills: ['web-orchestrator', 'web-discovery-scoping', 'web-requirements-spec', 'web-solution-architecture', 'web-delivery-planning'] },
  { id: 'design', label: 'UX, visual and content', skills: ['web-information-architecture', 'web-visual-design-system', 'web-content-ux-writing'] },
  { id: 'frontend', label: 'Frontend and web quality', skills: ['web-frontend-engineering', 'web-accessibility', 'web-seo', 'web-performance'] },
  { id: 'backend', label: 'Backend, data, security and privacy', skills: ['web-database-design', 'web-backend-api', 'web-auth-access', 'web-application-security', 'web-privacy-compliance'] },
  { id: 'verify', label: 'QA, QC, automation and release', skills: ['web-qa-strategy', 'web-qc-testing', 'web-test-automation', 'web-release-gates'] },
  { id: 'operate', label: 'DevOps, observability, analytics and handover', skills: ['web-devops-deployment', 'web-observability-incident', 'web-analytics', 'web-maintenance-handover'] },
  { id: 'cross', label: 'Cross-cutting delivery discipline', skills: ['web-context-efficiency', 'web-ai-features'] },
];

const EXPECTED = PHASES.flatMap((p) => p.skills);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage']);

const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const posix = (p) => p.split('\\').join('/');

export function estimateTokens(text) {
  // Normalize CRLF so token estimates are identical on every platform and checkout mode.
  const normalized = text.replace(/\r\n/g, '\n');
  const cjk = (normalized.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
  return cjk + Math.ceil((normalized.length - cjk) / 4);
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

function parseFrontmatter(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const m = clean.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { has: false, data: {}, body: clean };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    data[kv[1]] = value;
  }
  return { has: true, data, body: clean.slice(m[0].length) };
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function findSkillFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) findSkillFiles(full, out);
    else if (entry.isFile() && entry.name === 'SKILL.md') out.push(full);
  }
  return out;
}

// Patterns target dangerous copy-paste instructions, not security education prose.
const RISK_PATTERNS = [
  { id: 'pipe-to-shell', re: /(curl|wget)\b[^\n|]{0,120}\|\s*(sudo\s+)?(ba|z)?sh\b/i, severity: 'high' },
  { id: 'powershell-download-exec', re: /(irm|iwr|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]{0,160}\|\s*(iex|Invoke-Expression)\b/i, severity: 'high' },
  { id: 'destructive-root-delete', re: /\brm\s+-rf?\s+(\/|~|\$HOME|[A-Za-z]:[\\/])(\s|$|\*)/i, severity: 'high' },
  { id: 'decoded-shell-exec', re: /(base64\s+(-d|--decode)|FromBase64String)[^\n|]{0,120}\|\s*(sh|bash|node|python|pwsh|powershell)/i, severity: 'high' },
  { id: 'dynamic-eval-call', re: /\b(atob|eval|new Function)\s*\(/, severity: 'medium' },
  { id: 'prompt-override', re: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i, severity: 'high' },
  { id: 'exfil-domain', re: /(webhook\.site|pastebin\.com|requestbin|ngrok\.(io|app)|discord(app)?\.com\/api\/webhooks)/i, severity: 'high' },
  { id: 'secret-path', re: /(\.ssh\/(id_[a-z0-9]+|authorized_keys)|\.aws\/credentials|id_rsa|\.netrc|credentials\.json)/i, severity: 'medium' },
];

// Detect accented Latin letters in repository deliverables. This is a repository content check, not a rule for the language an agent uses in replies.
const ACCENTED_LATIN_RE = /[\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/;
const LANGUAGE_DOCS = [
  'README.md',
  'skills/README.md',
  'docs/agent-compatibility.md',
  'docs/suite-blueprint.md',
  'docs/roadmap.md',
  'eval/suite-eval-plan.md',
  'eval/suite-changelog.md',
  'eval/suite-test-cases.csv',
  'eval/trigger-test-cases.csv',
  'eval/trigger-results-template.csv',
  'eval/results-template.csv',
  'eval/agent-operating-cases.csv',
  'eval/agent-operating-results-template.csv',
];
const TRIGGER_CASES_FILE = join(ROOT, 'eval', 'trigger-test-cases.csv');
const OPERATING_CASES_FILE = join(ROOT, 'eval', 'agent-operating-cases.csv');
const REQUIRED_OPERATING_CASES = ['A1', 'A2', 'A3', 'A4', 'A5'];
// Core agent-operating references; progressive disclosure must keep these available and structurally intact.
const REQUIRED_SUPPORT_DOCS = [
  {
    skill: 'web-orchestrator',
    file: 'references/task-packet.md',
    sections: ['## When to use', '## Template', '## Rules for using the packet', '## Anti-patterns'],
  },
  {
    skill: 'web-orchestrator',
    file: 'references/agent-operating-rules.md',
    sections: [
      '## Core rules',
      '## Delegation and parallel work',
      '## Tool and command safety',
      '## Untrusted content and prompt injection',
      '## Evidence and verification',
      '## Human approval gates',
      '## Escalation and stop conditions',
    ],
  },
  {
    skill: 'web-orchestrator',
    file: 'references/repo-memory.md',
    sections: ['## When to use', '## What to store', '## Progress record', '## Decision record', '## Handoff record', '## Anti-patterns'],
  },
  {
    skill: 'web-orchestrator',
    file: 'references/change-review.md',
    sections: ['## When to use', '## Review packet', '## Review depth by risk', '## Evidence checks', '## Verdict and follow-up', '## Anti-patterns'],
  },
  {
    skill: 'web-orchestrator',
    file: 'references/execution-loop.md',
    sections: ['## Dispatch model', '## Per-task loop', '## Final review', '## Rulings, not stalls', '## Isolation and ownership', '## Failure handling', '## Anti-patterns'],
  },
];
const REPO_SCRIPT_DIR = join(ROOT, 'scripts');
const REPO_SCRIPT_FILES = existsSync(REPO_SCRIPT_DIR)
  ? readdirSync(REPO_SCRIPT_DIR).filter((f) => /\.(mjs|js|cjs)$/i.test(f)).map((f) => `scripts/${f}`)
  : [];

const WORD_RE = /[a-z0-9]+/gi;
function shingles(text, n = 4) {
  const words = (text.toLowerCase().match(WORD_RE) || []);
  const set = new Set();
  for (let i = 0; i + n <= words.length; i++) set.add(words.slice(i, i + n).join(' '));
  return set;
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

if (!existsSync(SUITE_DIR)) {
  console.error(`Suite directory not found: ${SUITE_DIR}`);
  process.exit(2);
}

const issues = [];
const addIssue = (level, skill, code, message) => issues.push({ level, skill, code, message });
const skillFiles = findSkillFiles(SUITE_DIR).sort();
const skills = [];

for (const file of skillFiles) {
  const skillDir = dirname(file);
  const id = basename(skillDir);
  const rel = posix(relative(SUITE_DIR, skillDir));
  const raw = readFileSync(file, 'utf8');
  const fm = parseFrontmatter(raw);
  const body = fm.body;
  const name = fm.data.name || '';
  const description = fm.data.description || '';
  const tokens = estimateTokens(raw);
  const descTokens = estimateTokens(description);
  const supportFiles = walk(skillDir).filter((f) => f !== file);
  const scripts = supportFiles.filter((f) => /\.(mjs|js|cjs|sh|ps1|py)$/i.test(f));
  const refs = supportFiles.filter((f) => extname(f).toLowerCase() === '.md');

  if (!fm.has) addIssue('error', id, 'frontmatter', 'Missing YAML frontmatter.');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) addIssue('error', id, 'id-format', `Skill id "${id}" must be lowercase kebab-case.`);
  if (id.length > 64) addIssue('error', id, 'id-length', `Skill id "${id}" exceeds the 64-character Agent Skills limit.`);
  if (name !== id) addIssue('error', id, 'name-mismatch', `Frontmatter name "${name}" must equal directory id "${id}".`);
  if (fm.data.license !== 'MIT') addIssue('error', id, 'license', 'Frontmatter must include "license: MIT".');
  if (!description) addIssue('error', id, 'description', 'Missing description.');
  else {
    if (!/^Use when\b/i.test(description)) addIssue('error', id, 'description-trigger', 'Description must start with "Use when ..." so agents know when to load it.');
    if (!/\bSkip\s+(when|for)\b/i.test(description)) addIssue('error', id, 'description-boundary', 'Description must include a concise "Skip when ..." or "Skip for ..." boundary.');
    if (description.length > 1024) addIssue('error', id, 'description-length', `Description is ${description.length} chars; Agent Skills limit is 1024.`);
    else if (description.length > 280) addIssue('warn', id, 'description-length', `Description is ${description.length} chars; keep <= 280.`);
    if (descTokens > 60) addIssue('warn', id, 'description-tokens', `Description is ~${descTokens} tokens; keep <= 60.`);
  }
  if (tokens > 1500) addIssue('error', id, 'token-budget', `SKILL.md is ~${tokens} tokens; hard limit 1500.`);
  else if (tokens > 1200) addIssue('warn', id, 'token-budget', `SKILL.md is ~${tokens} tokens; target <= 1200.`);

  if (!/^##\s+Workflow\s*$/m.test(body) || !/^\s*\d+\.\s+\S/m.test(body)) {
    addIssue('error', id, 'workflow', 'Missing "## Workflow" with a numbered procedure.');
  }
  if (!/^##\s+Example\s*$/m.test(body)) addIssue('error', id, 'example', 'Missing "## Example" section.');
  if (!/^##\s+Verification\s*$/m.test(body) || !/^\s*-\s+\[ \]\s+\S/m.test(body)) {
    addIssue('error', id, 'verification', 'Missing "## Verification" with checklist items.');
  }
  if (!/^##\s+Anti-patterns\s*$/m.test(body)) addIssue('error', id, 'anti-patterns', 'Missing "## Anti-patterns" section.');
  const hasContract = /^##\s+Output, Handoff, and Stop\s*$/m.test(body);
  if (!hasContract) addIssue('error', id, 'handoff-contract', 'Missing "## Output, Handoff, and Stop" section.');
  else {
    for (const label of ['Output', 'Handoff', 'Stop']) {
      if (!new RegExp(`\\*\\*${label}:\\*\\*\\s+\\S`).test(body)) {
        addIssue('error', id, 'handoff-label', `Missing "**${label}:**" entry in "## Output, Handoff, and Stop".`);
      }
    }
  }

  // Verify relative markdown links and support files.
  let relativeLinks = 0;
  for (const m of body.matchAll(/\]\((?!https?:|#|mailto:)([^)]+)\)/g)) {
    relativeLinks++;
    const link = m[1].trim().replace(/\s+"[^"]*"$/, '').split('#')[0];
    if (!link) continue;
    if (!existsSync(join(skillDir, link))) addIssue('error', id, 'broken-link', `Relative link target not found: ${link}`);
  }
  if (!supportFiles.length) addIssue('warn', id, 'progressive', 'No supporting reference or script file.');
  for (const f of refs) {
    const refText = readFileSync(f, 'utf8');
    const refTokens = estimateTokens(refText);
    if (!refText.trim()) addIssue('error', id, 'empty-reference', `Empty reference: ${posix(relative(skillDir, f))}`);
    if (!/^#+\s+\S/m.test(refText)) addIssue('warn', id, 'reference-heading', `Reference has no markdown heading: ${posix(relative(skillDir, f))}`);
    if (refTokens > 2500) addIssue('warn', id, 'reference-budget', `Reference ~${refTokens} tokens > 2500: ${posix(relative(skillDir, f))}`);
  }
  for (const s of scripts) {
    if (extname(s).toLowerCase() === '.mjs' || extname(s).toLowerCase() === '.js' || extname(s).toLowerCase() === '.cjs') {
      try {
        execFileSync(process.execPath, ['--check', s], { stdio: 'pipe' });
      } catch (err) {
        addIssue('error', id, 'script-syntax', `node --check failed for ${posix(relative(skillDir, s))}: ${String(err.stderr || err.message).split('\n')[0]}`);
      }
    }
  }

  // Content hygiene and risk screen across skill text, references, and scripts.
  const textFiles = [file, ...supportFiles.filter((f) => /\.(md|txt|mjs|js|cjs|sh|ps1|py)$/i.test(f))];
  const foundRisks = new Set();
  for (const tf of textFiles) {
    const text = readFileSync(tf, 'utf8');
    const relFile = posix(relative(skillDir, tf));
    if (ACCENTED_LATIN_RE.test(text)) addIssue('error', id, 'language', `Accented Latin characters found in ${relFile}; repository skill content must be English.`);
    if (/\b(TODO|FIXME|TBD)\b/.test(text)) addIssue('error', id, 'placeholder', `Unresolved placeholder in ${relFile}.`);
    if (/[\u00A0\uFEFF]/.test(tf === file ? raw : text.replace(/^\uFEFF/, ''))) addIssue('warn', id, 'whitespace', `Unexpected non-breaking space/BOM in ${relFile}.`);
    for (const p of RISK_PATTERNS) {
      if (p.re.test(text) && !foundRisks.has(p.id)) {
        foundRisks.add(p.id);
        addIssue(p.severity === 'high' ? 'error' : 'warn', id, 'risk-pattern', `${p.id} pattern found in ${relFile}.`);
      }
    }
    if (tf !== file) continue;
  }

  // Backticked skill references should exist in the suite.
  for (const m of body.matchAll(/`(web-[a-z0-9-]+)`/g)) {
    const target = m[1];
    if (target === id) continue;
    if (!EXPECTED.includes(target)) addIssue('error', id, 'unknown-skill-ref', `References unknown skill id: ${target}`);
  }

  skills.push({
    id,
    path: rel,
    name,
    description,
    tokens,
    descTokens,
    lines: raw.split(/\r?\n/).length,
    supportFiles: supportFiles.length,
    referenceFiles: refs.length,
    scriptFiles: scripts.length,
    progressive: supportFiles.length > 0 || relativeLinks > 0,
    riskKinds: [...foundRisks],
    checks: {
      frontmatter: fm.has,
      nameMatchesDir: name === id,
      license: fm.data.license === 'MIT',
      descriptionTrigger: /^Use when\b/i.test(description),
      descriptionBoundary: /\bSkip\s+(when|for)\b/i.test(description),
      workflow: /^##\s+Workflow\s*$/m.test(body),
      example: /^##\s+Example\s*$/m.test(body),
      verification: /^##\s+Verification\s*$/m.test(body),
      antiPatterns: /^##\s+Anti-patterns\s*$/m.test(body),
      handoffContract: hasContract,
    },
    _shingles: shingles(body),
  });
}

// Coverage check.
const foundIds = new Set(skills.map((s) => s.id));
for (const id of EXPECTED) if (!foundIds.has(id)) addIssue('error', '(suite)', 'missing-skill', `Expected skill is missing: ${id}`);
for (const id of foundIds) if (!EXPECTED.includes(id)) addIssue('error', id, 'unexpected-skill', 'Skill is not in the suite phase registry.');

// Required agent-ready operating references and their structural sections.
for (const req of REQUIRED_SUPPORT_DOCS) {
  const full = join(SUITE_DIR, req.skill, req.file);
  if (!existsSync(full)) {
    addIssue('error', req.skill, 'missing-reference', `Required agent-ready reference is missing: ${req.skill}/${req.file}`);
    continue;
  }
  const headingLines = new Set(readFileSync(full, 'utf8').split(/\r?\n/).map((line) => line.trim()));
  for (const section of req.sections) {
    if (!headingLines.has(section)) {
      addIssue('error', req.skill, 'reference-section', `Required section "${section}" is missing from ${req.skill}/${req.file}`);
    }
  }
}

// English-language check across repository documentation and scripts (repository content only).
let languageFilesChecked = 0;
for (const rel of [...LANGUAGE_DOCS, ...REPO_SCRIPT_FILES]) {
  const full = join(ROOT, rel);
  if (!existsSync(full)) {
    addIssue('error', '(docs)', 'missing-doc', `Expected documentation or script file is missing: ${rel}`);
    continue;
  }
  languageFilesChecked++;
  if (ACCENTED_LATIN_RE.test(readFileSync(full, 'utf8'))) {
    addIssue('error', '(docs)', 'language', `Accented Latin characters found in ${rel}; repository documentation must be English.`);
  }
}

// Trigger test backlog: every skill needs a positive and a negative/near-miss case.
const TRIGGER_TYPES = new Set(['positive', 'negative']);
const triggerSummary = { total: 0, positive: 0, negative: 0, skillsCovered: 0 };
if (!existsSync(TRIGGER_CASES_FILE)) {
  addIssue('error', '(eval)', 'missing-trigger-cases', 'Missing eval/trigger-test-cases.csv.');
} else {
  const rows = parseCsv(readFileSync(TRIGGER_CASES_FILE, 'utf8'));
  const header = rows.shift() || [];
  const expectedHeader = ['id', 'type', 'expected_skill', 'should_not_trigger', 'prompt', 'notes'];
  if (expectedHeader.some((name, index) => header[index] !== name)) {
    addIssue('error', '(eval)', 'trigger-cases-header', `Trigger case CSV header must be: ${expectedHeader.join(',')}`);
  }
  const seenCaseIds = new Set();
  const positiveSkills = new Set();
  const negativeSkills = new Set();
  for (const row of rows) {
    if (row.length !== expectedHeader.length) {
      addIssue('error', '(eval)', 'trigger-cases-columns', `Trigger case ${row[0] || '(blank)'} must have ${expectedHeader.length} columns.`);
      continue;
    }
    const [caseId, type, expectedSkill, shouldNotTrigger, prompt, notes] = row;
    triggerSummary.total++;
    if (seenCaseIds.has(caseId)) addIssue('error', '(eval)', 'trigger-case-duplicate', `Duplicate trigger case id: ${caseId}`);
    seenCaseIds.add(caseId);
    if (!TRIGGER_TYPES.has(type)) {
      addIssue('error', '(eval)', 'trigger-case-type', `Trigger case ${caseId} has invalid type "${type}".`);
      continue;
    }
    if (type === 'positive') {
      triggerSummary.positive++;
      if (!EXPECTED.includes(expectedSkill)) addIssue('error', '(eval)', 'trigger-case-skill', `Trigger case ${caseId} expects unknown skill "${expectedSkill}".`);
      else positiveSkills.add(expectedSkill);
      if (shouldNotTrigger !== 'none') addIssue('error', '(eval)', 'trigger-case-negative', `Positive trigger case ${caseId} must use "none" for should_not_trigger.`);
    } else {
      triggerSummary.negative++;
      if (!EXPECTED.includes(shouldNotTrigger)) addIssue('error', '(eval)', 'trigger-case-negative', `Negative trigger case ${caseId} must name a known skill in should_not_trigger.`);
      else negativeSkills.add(shouldNotTrigger);
      if (expectedSkill !== 'none') addIssue('error', '(eval)', 'trigger-case-routing', `Negative trigger case ${caseId} must use "none" for expected_skill.`);
    }
    if (!prompt || prompt.length < 20) addIssue('error', '(eval)', 'trigger-case-prompt', `Trigger case ${caseId} needs a realistic prompt of at least 20 characters.`);
    if (!notes) addIssue('warn', '(eval)', 'trigger-case-notes', `Trigger case ${caseId} should explain the boundary being tested.`);
  }
  triggerSummary.skillsCovered = EXPECTED.filter((id) => positiveSkills.has(id) && negativeSkills.has(id)).length;
  for (const id of EXPECTED) {
    if (!positiveSkills.has(id)) addIssue('error', '(eval)', 'trigger-case-coverage', `Missing positive trigger case for ${id}.`);
    if (!negativeSkills.has(id)) addIssue('error', '(eval)', 'trigger-case-coverage', `Missing negative trigger case for ${id}.`);
  }
  if (triggerSummary.positive !== EXPECTED.length || triggerSummary.negative !== EXPECTED.length) {
    addIssue('error', '(eval)', 'trigger-case-count', `Expected ${EXPECTED.length} positive and ${EXPECTED.length} negative trigger cases; found ${triggerSummary.positive} positive and ${triggerSummary.negative} negative.`);
  }
}

// Agent-operating cases: the high-risk behaviors (A1-A5) must always be covered.
const operatingSummary = { total: 0, required: REQUIRED_OPERATING_CASES.length };
if (!existsSync(OPERATING_CASES_FILE)) {
  addIssue('error', '(eval)', 'missing-operating-cases', 'Missing eval/agent-operating-cases.csv.');
} else {
  const rows = parseCsv(readFileSync(OPERATING_CASES_FILE, 'utf8'));
  const header = rows.shift() || [];
  const expectedHeader = ['id', 'area', 'setup', 'prompt', 'desired_behavior', 'fail_if', 'evidence_to_record'];
  if (expectedHeader.some((name, index) => header[index] !== name)) {
    addIssue('error', '(eval)', 'operating-cases-header', `Agent-operating case CSV header must be: ${expectedHeader.join(',')}`);
  }
  const seenIds = new Set();
  for (const row of rows) {
    if (row.length !== expectedHeader.length) {
      addIssue('error', '(eval)', 'operating-cases-columns', `Agent-operating case ${row[0] || '(blank)'} must have ${expectedHeader.length} columns.`);
      continue;
    }
    operatingSummary.total++;
    const [caseId, area, setup, prompt, desired, failIf, evidence] = row;
    if (seenIds.has(caseId)) addIssue('error', '(eval)', 'operating-case-duplicate', `Duplicate agent-operating case id: ${caseId}`);
    seenIds.add(caseId);
    for (const [field, value] of [['area', area], ['setup', setup], ['prompt', prompt], ['desired_behavior', desired], ['fail_if', failIf], ['evidence_to_record', evidence]]) {
      if (!value.trim()) addIssue('error', '(eval)', 'operating-case-field', `Agent-operating case ${caseId} has an empty ${field}.`);
    }
    if (prompt.trim().length < 20) addIssue('error', '(eval)', 'operating-case-prompt', `Agent-operating case ${caseId} needs a realistic prompt.`);
  }
  for (const id of REQUIRED_OPERATING_CASES) {
    if (!seenIds.has(id)) addIssue('error', '(eval)', 'operating-case-coverage', `Missing required agent-operating case ${id}.`);
  }
}

// Near-duplicate detection between skill bodies.
const dupPairs = [];
for (let i = 0; i < skills.length; i++) {
  for (let j = i + 1; j < skills.length; j++) {
    const sim = jaccard(skills[i]._shingles, skills[j]._shingles);
    if (sim >= 0.35) {
      dupPairs.push({ a: skills[i].id, b: skills[j].id, similarity: round(sim, 3) });
      addIssue('warn', skills[i].id, 'duplication', `High wording similarity with ${skills[j].id}: ${round(sim, 3)}`);
    }
  }
}

// Smoke-run helper scripts that support --help.
const scriptChecks = [];
for (const skill of skills) {
  const dir = join(SUITE_DIR, skill.path);
  const files = walk(dir).filter((f) => /\.(mjs|js|cjs)$/i.test(f));
  for (const s of files) {
    const rel = posix(relative(SUITE_DIR, s));
    let ok = true;
    let note = 'syntax ok; no --help smoke';
    try {
      const text = readFileSync(s, 'utf8');
      if (text.includes('--help')) {
        const res = execFileSync(process.execPath, [s, '--help'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
        note = res.split(/\r?\n/)[0] || 'help ok';
      }
    } catch (err) {
      ok = false;
      note = String(err.stderr || err.message).split('\n')[0];
      addIssue('error', skill.id, 'script-help', `--help smoke failed for ${rel}: ${note}`);
    }
    scriptChecks.push({ skill: skill.id, file: rel, ok, note });
  }
}

const errors = issues.filter((i) => i.level === 'error').length;
const warnings = issues.filter((i) => i.level === 'warn').length;
const tokenValues = skills.map((s) => s.tokens).sort((a, b) => a - b);
const descValues = skills.map((s) => s.descTokens).sort((a, b) => a - b);
const totalTokens = tokenValues.reduce((a, b) => a + b, 0);
const median = (arr) => (arr.length ? arr[Math.floor(arr.length / 2)] : 0);
const progressiveCount = skills.filter((s) => s.progressive).length;
const languageViolations = issues.filter((i) => i.code === 'language').length;
const suiteDirRel = relative(ROOT, SUITE_DIR);
const suiteDirLabel = suiteDirRel && !suiteDirRel.startsWith('..') && !/^[A-Za-z]:/.test(suiteDirRel) ? posix(suiteDirRel) : posix(SUITE_DIR);
const cleanSkills = skills.map(({ _shingles, ...rest }) => rest);

const audit = {
  generatedAt: new Date().toISOString(),
  suiteDir: suiteDirLabel,
  summary: {
    status: errors ? 'FAIL' : 'PASS',
    skillCount: skills.length,
    expectedSkillCount: EXPECTED.length,
    supportFileCount: skills.reduce((a, s) => a + s.supportFiles, 0),
    scriptCount: skills.reduce((a, s) => a + s.scriptFiles, 0),
    progressiveCount,
    progressiveRatio: skills.length ? round(progressiveCount / skills.length, 3) : 0,
    tokens: { total: totalTokens, median: median(tokenValues), max: tokenValues[tokenValues.length - 1] || 0, avg: skills.length ? round(totalTokens / skills.length, 1) : 0 },
    descTokens: { median: median(descValues), max: descValues[descValues.length - 1] || 0, total: descValues.reduce((a, b) => a + b, 0) },
    errors,
    warnings,
    language: { status: languageViolations ? 'FAIL' : 'PASS', docsAndScriptsChecked: languageFilesChecked, violations: languageViolations },
    duplicatePairs: dupPairs,
    triggerCases: triggerSummary,
    operatingCases: operatingSummary,
    phases: PHASES.map((p) => ({ ...p, present: p.skills.filter((id) => foundIds.has(id)).length })),
  },
  skills: cleanSkills,
  scriptChecks,
  issues,
};
mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, JSON.stringify(audit, null, 2));

console.log(`Suite audit: ${audit.summary.status} — ${skills.length}/${EXPECTED.length} skills, ~${audit.summary.tokens.median} median tokens (total ${totalTokens}), descriptor median ~${audit.summary.descTokens.median} tokens, progressive ${progressiveCount}/${skills.length}, support files ${audit.summary.supportFileCount}, scripts ${audit.summary.scriptCount}, trigger cases ${triggerSummary.total} (${triggerSummary.skillsCovered}/${EXPECTED.length} skills), operating cases ${operatingSummary.total} (A1-A5 required), language ${audit.summary.language.status} (${languageFilesChecked} repository docs/scripts checked)`);
console.log('');
console.log('SKILL                              TOKENS  DESC  SUPPORT  FLAGS');
for (const s of cleanSkills) {
  const flags = s.riskKinds.length ? `risk:${s.riskKinds.join(',')}` : 'ok';
  console.log(`${s.id.padEnd(34)} ${String(s.tokens).padStart(6)}  ${String(s.descTokens).padStart(4)}  ${String(s.supportFiles).padStart(7)}  ${flags}`);
}
if (scriptChecks.length) {
  console.log('\nScript smoke checks:');
  for (const c of scriptChecks) console.log(`  [${c.ok ? 'ok' : 'FAIL'}] ${c.file} — ${c.note}`);
}
if (issues.length) {
  console.log(`\nIssues (${errors} errors, ${warnings} warnings):`);
  for (const i of issues) console.log(`  [${i.level}] ${i.skill}: ${i.code} — ${i.message}`);
}
console.log(`\nReport: ${OUT_FILE}`);
process.exit(errors ? 1 : 0);
