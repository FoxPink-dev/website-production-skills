#!/usr/bin/env node
// Functional tests for scripts/install-suite.mjs: profiles, dry-run, install, force replace, verify, and errors.
// Usage: node scripts/test-suite-cli.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INSTALLER = join(ROOT, 'scripts', 'install-suite.mjs');
const SUITE_DIR = join(ROOT, 'skills');
const BASE_DIR = mkdtempSync(join(tmpdir(), 'web-suite-cli-'));
let sequence = 0;

function makeDir(label) {
  const dir = join(BASE_DIR, `${++sequence}-${label}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function run(args, { cwd = BASE_DIR, home = join(BASE_DIR, 'default-home') } = {}) {
  mkdirSync(home, { recursive: true });
  const result = spawnSync(process.execPath, [INSTALLER, ...args], {
    cwd,
    env: { ...process.env, HOME: home, USERPROFILE: home },
    encoding: 'utf8',
  });
  return { status: result.status, output: `${result.stdout || ''}${result.stderr || ''}` };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

function norm(text) {
  return text.replace(/\\/g, '/');
}

// Resolve a project-scope profile path under an existing base directory. The base
// is canonicalized because child processes see macOS /var as /private/var via getcwd().
// Global paths derive from $HOME as given, so they are compared without canonicalizing.
function canonicalTarget(base, rel) {
  return join(realpathSync(base), ...rel.split('/').filter(Boolean));
}

function listAllFiles(dir, base = dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) listAllFiles(full, base, out);
    else if (entry.isFile()) out.push(relative(base, full).replace(/\\/g, '/'));
  }
  return out.sort();
}

function countVerifiedFiles() {
  return readdirSync(SUITE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(SUITE_DIR, entry.name, 'SKILL.md')))
    .reduce((total, entry) => total + listAllFiles(join(SUITE_DIR, entry.name)).length, 0);
}

function skillCount() {
  return readdirSync(SUITE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(SUITE_DIR, entry.name, 'SKILL.md'))).length;
}

const PROFILE_PATHS = {
  universal: ['.agents/skills', '~/.agents/skills'],
  opencode: ['.opencode/skills', '~/.config/opencode/skills'],
  claude: ['.claude/skills', '~/.claude/skills'],
  codex: ['.agents/skills', '~/.agents/skills'],
  kiro: ['.kiro/skills', '~/.kiro/skills'],
  cursor: ['.cursor/skills', '~/.cursor/skills'],
  copilot: ['.github/skills', '~/.copilot/skills'],
  gemini: ['.gemini/skills', '~/.gemini/skills'],
  qwen: ['.qwen/skills', '~/.qwen/skills'],
  cline: ['.cline/skills', '~/.cline/skills'],
  roo: ['.roo/skills', '~/.roo/skills'],
  kilo: ['.kilo/skills', '~/.kilo/skills'],
  factory: ['.factory/skills', '~/.factory/skills'],
  devin: ['.devin/skills', '~/.config/devin/skills'],
  junie: ['.junie/skills', '~/.junie/skills'],
  augment: ['.augment/skills', '~/.augment/skills'],
  letta: ['.agents/skills', '~/.letta/skills'],
  commandcode: ['.commandcode/skills', '~/.commandcode/skills'],
  amp: ['.agents/skills', '~/.config/agents/skills'],
  goose: ['.agents/skills', '~/.agents/skills'],
  openhands: ['.agents/skills', '~/.agents/skills'],
  vibe: ['.vibe/skills', '~/.vibe/skills'],
  warp: ['.agents/skills', '~/.agents/skills'],
  openclaw: ['.agents/skills', '~/.agents/skills'],
};

const ALIASES = {
  'claude-code': 'claude',
  'github-copilot': 'copilot',
  vscode: 'copilot',
  'gemini-cli': 'gemini',
  'qwen-code': 'qwen',
  'roo-code': 'roo',
  'kilo-code': 'kilo',
  droid: 'factory',
  windsurf: 'devin',
  auggie: 'augment',
  'command-code': 'commandcode',
  'mistral-vibe': 'vibe',
  'open-hands': 'openhands',
  agents: 'universal',
  'agent-skills': 'universal',
};

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test('list profiles includes the full agent matrix', () => {
  const result = run(['--list-agents']);
  assertEqual(result.status, 0, 'exit code');
  assert(result.output.includes('Agent install profiles (24)'), 'profile count');
  for (const profile of Object.keys(PROFILE_PATHS)) assert(result.output.includes(profile), `missing profile ${profile}`);
  assert(result.output.includes('.agents/skills'), 'shared path');
  assert(result.output.includes('docs/agent-compatibility.md'), 'docs pointer');
});

test('list skills reports the full catalog and description overhead', () => {
  const result = run(['--list']);
  assertEqual(result.status, 0, 'exit code');
  assert(result.output.includes(`Available production skills (${skillCount()})`), 'skill count');
  assert(result.output.includes('web-orchestrator'), 'sample skill');
  assert(/All descriptions cost ~\d+ tokens per agent step/.test(result.output), 'description overhead');
});

test('dry-run plans a project install without creating directories', () => {
  const project = makeDir('dry-run');
  const result = run(['--agent', 'claude', '--ids=web-seo,web-accessibility', '--dry-run'], { cwd: project });
  assertEqual(result.status, 0, 'exit code');
  assert(result.output.includes('[dry-run] install web-seo'), 'plan line');
  assert(result.output.includes('No files were changed'), 'dry-run summary');
  assert(!existsSync(join(project, '.claude')), 'dry-run must not create target directory');
  assertEqual(readdirSync(project).length, 0, 'project must remain empty');
});

test('profile map resolves every project and global target', () => {
  const project = makeDir('profile-map');
  const home = makeDir('profile-map-home');
  for (const [profile, [projectPath, globalPath]] of Object.entries(PROFILE_PATHS)) {
    const local = run(['--agent', profile, '--ids=web-seo', '--dry-run'], { cwd: project, home });
    assertEqual(local.status, 0, `${profile} project exit code`);
    assert(local.output.includes(`Target skills directory: ${canonicalTarget(project, projectPath)}`), `${profile} project path: ${local.output}`);
    const globalRun = run(['--agent', profile, '--ids=web-seo', '--scope', 'global', '--dry-run'], { cwd: project, home });
    assertEqual(globalRun.status, 0, `${profile} global exit code`);
    assert(globalRun.output.includes(`Target skills directory: ${resolve(home, globalPath.slice(2))}`), `${profile} global path: ${globalRun.output}`);
  }
  assertEqual(readdirSync(project).length, 0, 'profile dry-runs must not write to project');
});

test('aliases resolve to canonical profiles', () => {
  const project = makeDir('aliases');
  for (const [alias, canonical] of Object.entries(ALIASES)) {
    const result = run(['--agent', alias, '--ids=web-seo', '--dry-run'], { cwd: project });
    assertEqual(result.status, 0, `${alias} exit code`);
    assert(result.output.includes(`Agent profile: ${canonical} (`), `${alias} should resolve to ${canonical}: ${result.output}`);
  }
});

test('project install copies and verifies selected skills only', () => {
  const project = makeDir('install-claude');
  const result = run(['--agent', 'claude', '--ids=web-seo,web-accessibility'], { cwd: project });
  assertEqual(result.status, 0, 'exit code');
  assert(result.output.includes('[installed+verified] web-seo'), 'verified output');
  assert(result.output.includes('Installed 2, replaced 0, skipped 0'), 'summary');
  const installedRoot = join(project, '.claude', 'skills');
  assertEqual(readdirSync(installedRoot).sort().join(','), 'web-accessibility,web-seo', 'only selected skills are installed');
  for (const rel of listAllFiles(join(SUITE_DIR, 'web-seo'))) {
    const source = readFileSync(join(SUITE_DIR, 'web-seo', rel));
    const target = readFileSync(join(installedRoot, 'web-seo', rel));
    assert(source.equals(target), `web-seo/${rel} must match source`);
  }
  assert(existsSync(join(installedRoot, 'web-accessibility', 'scripts', 'scan-html-a11y.mjs')), 'support script copied');
});

test('reinstall without force skips and preserves local edits', () => {
  const project = makeDir('skip-existing');
  assertEqual(run(['--agent', 'claude', '--ids=web-seo'], { cwd: project }).status, 0, 'initial install');
  const skillFile = join(project, '.claude', 'skills', 'web-seo', 'SKILL.md');
  writeFileSync(skillFile, `${readFileSync(skillFile, 'utf8')}\nLOCAL EDIT\n`);
  const result = run(['--agent', 'claude', '--ids=web-seo'], { cwd: project });
  assertEqual(result.status, 0, 'reinstall exit code');
  assert(result.output.includes('[skip] web-seo already exists'), 'skip output');
  assert(readFileSync(skillFile, 'utf8').includes('LOCAL EDIT'), 'existing file must be preserved without --force');
});

test('force replace removes stale files and leaves no temporary folders', () => {
  const project = makeDir('force-replace');
  const destRoot = join(project, '.claude', 'skills');
  assertEqual(run(['--agent', 'claude', '--ids=web-seo,web-accessibility'], { cwd: project }).status, 0, 'initial install');
  writeFileSync(join(destRoot, 'web-seo', 'stale.txt'), 'old');
  writeFileSync(join(destRoot, 'web-seo', 'SKILL.md'), 'corrupted');
  const result = run(['--agent', 'claude', '--ids=web-seo', '--force'], { cwd: project });
  assertEqual(result.status, 0, 'force exit code');
  assert(result.output.includes('[replaced+verified] web-seo'), 'replace output');
  assert(!existsSync(join(destRoot, 'web-seo', 'stale.txt')), 'stale file must be removed');
  assert(readFileSync(join(destRoot, 'web-seo', 'SKILL.md')).equals(readFileSync(join(SUITE_DIR, 'web-seo', 'SKILL.md'))), 'skill file must be restored');
  const leftovers = readdirSync(destRoot).filter((name) => name.startsWith('.'));
  assertEqual(leftovers.length, 0, `temporary folders left behind: ${leftovers.join(', ')}`);
});

test('global scope installs into the user home and not the project', () => {
  const project = makeDir('global-project');
  const home = makeDir('global-home');
  const result = run(['--agent', 'codex', '--scope', 'global', '--ids=web-orchestrator'], { cwd: project, home });
  assertEqual(result.status, 0, 'exit code');
  assert(existsSync(join(home, '.agents', 'skills', 'web-orchestrator', 'SKILL.md')), 'global target file');
  assert(!existsSync(join(project, '.agents')), 'project must stay untouched');
  assert(!existsSync(join(project, '.codex')), 'Codex uses .agents/skills, not .codex/skills');
});

test('custom destination supports clients without a profile', () => {
  const project = makeDir('custom-dest');
  const result = run(['--dest', 'custom/skills', '--ids=web-context-efficiency'], { cwd: project });
  assertEqual(result.status, 0, 'exit code');
  assert(existsSync(join(project, 'custom', 'skills', 'web-context-efficiency', 'SKILL.md')), 'custom target file');
  assert(!existsSync(join(project, '.claude')), 'no default profile directory created');
});

test('all suite skills install and verify for the universal profile', () => {
  const project = makeDir('all-universal');
  const result = run(['--agent', 'universal'], { cwd: project });
  assertEqual(result.status, 0, 'exit code');
  assert(result.output.includes(`Installed ${skillCount()}, replaced 0, skipped 0`), 'summary');
  assert(result.output.includes(`verified ${countVerifiedFiles()} file(s)`), 'verified file count');
  const destRoot = join(project, '.agents', 'skills');
  assertEqual(readdirSync(destRoot).length, skillCount(), 'installed skill count');
  assertEqual(readdirSync(destRoot).filter((name) => name.startsWith('.')).length, 0, 'no temp folders');
  const verify = run(['--agent', 'universal', '--verify'], { cwd: project });
  assertEqual(verify.status, 0, 'verify exit code');
  assert(verify.output.includes(`Verification: ${skillCount()}/${skillCount()} skill(s) match`), 'verify all summary');
});

test('verify detects changed and missing files without modifying them', () => {
  const project = makeDir('verify');
  assertEqual(run(['--agent', 'claude', '--ids=web-seo,web-accessibility'], { cwd: project }).status, 0, 'install');
  const destRoot = join(project, '.claude', 'skills');
  const good = run(['--agent', 'claude', '--ids=web-seo,web-accessibility', '--verify'], { cwd: project });
  assertEqual(good.status, 0, 'verify good exit code');
  assert(good.output.includes('[ok] web-seo'), 'verify ok line');
  assert(good.output.includes('2/2 skill(s) match'), 'verify good summary');
  assertEqual(run(['--agent', 'claude', '--verify'], { cwd: project }).status, 0, 'verify all installed without ids');

  writeFileSync(join(destRoot, 'web-seo', 'SKILL.md'), 'tampered');
  rmSync(join(destRoot, 'web-accessibility', 'references', 'wcag-checklist.md'));
  const bad = run(['--agent', 'claude', '--ids=web-seo,web-accessibility', '--verify'], { cwd: project });
  assertEqual(bad.status, 1, 'verify bad exit code');
  assert(bad.output.includes('[failed] web-seo') && bad.output.includes('changed: SKILL.md'), 'changed file detection');
  assert(bad.output.includes('[failed] web-accessibility') && bad.output.includes('missing: references/wcag-checklist.md'), 'missing file detection');
  assertEqual(readFileSync(join(destRoot, 'web-seo', 'SKILL.md'), 'utf8'), 'tampered', 'verify must not modify files');
});

test('argument and target errors fail clearly', () => {
  const project = makeDir('errors');
  const empty = makeDir('empty-verify');

  const unknownAgent = run(['--agent', 'not-a-real-agent', '--ids=web-seo', '--dry-run'], { cwd: project });
  assertEqual(unknownAgent.status, 1, 'unknown agent exit code');
  assert(unknownAgent.output.includes('Unknown agent profile') && unknownAgent.output.includes('--list-agents'), 'unknown agent message');

  const both = run(['--agent', 'claude', '--dest', 'x'], { cwd: project });
  assertEqual(both.status, 1, 'conflicting target exit code');
  assert(both.output.includes('Use either --agent or --dest'), 'conflicting target message');

  const neither = run([], { cwd: project });
  assertEqual(neither.status, 1, 'missing target exit code');
  assert(neither.output.includes('Specify an agent with --agent'), 'missing target message');

  const scopeWithDest = run(['--dest', 'x', '--scope', 'global'], { cwd: project });
  assertEqual(scopeWithDest.status, 1, 'scope with dest exit code');
  assert(scopeWithDest.output.includes('--scope applies only to --agent'), 'scope with dest message');

  const unknownId = run(['--agent', 'claude', '--ids=web-nope', '--dry-run'], { cwd: project });
  assertEqual(unknownId.status, 1, 'unknown id exit code');
  assert(unknownId.output.includes('Unknown skill id(s): web-nope'), 'unknown id message');

  const verifyDryRun = run(['--agent', 'claude', '--verify', '--dry-run'], { cwd: project });
  assertEqual(verifyDryRun.status, 1, 'verify+dry-run exit code');
  assert(verifyDryRun.output.includes('Use either --verify or --dry-run'), 'verify+dry-run message');

  const verifyEmpty = run(['--agent', 'claude', '--verify'], { cwd: empty });
  assertEqual(verifyEmpty.status, 1, 'verify empty exit code');
  assert(verifyEmpty.output.includes('Destination skills directory does not exist'), 'verify empty message');
});

let passed = 0;
const results = [];
try {
  for (const { name, fn } of tests) {
    try {
      fn();
      passed++;
      results.push({ name, ok: true });
      console.log(`[PASS] ${name}`);
    } catch (error) {
      results.push({ name, ok: false, error: error.message });
      console.log(`[FAIL] ${name}: ${error.message}`);
    }
  }
} finally {
  rmSync(BASE_DIR, { recursive: true, force: true });
}

const failed = results.filter((result) => !result.ok).length;
const report = { generatedAt: new Date().toISOString(), passed, failed, results };
mkdirSync(join(ROOT, 'eval'), { recursive: true });
writeFileSync(join(ROOT, 'eval', 'suite-cli-test.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(`\nCLI tests: ${passed}/${results.length} passed. Report: eval/suite-cli-test.json`);
process.exit(failed ? 1 : 0);
