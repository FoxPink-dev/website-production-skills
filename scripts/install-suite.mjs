#!/usr/bin/env node
// Install or verify the original production skill suite for Agent Skills clients.
// Usage:
//   node scripts/install-suite.mjs --list
//   node scripts/install-suite.mjs --list-agents
//   node scripts/install-suite.mjs --agent <profile> [--scope project|global] [--ids=id1,id2] [--force] [--dry-run]
//   node scripts/install-suite.mjs --dest <skills-dir> [--ids=id1,id2] [--force] [--dry-run]
//   node scripts/install-suite.mjs (--agent <profile> | --dest <skills-dir>) [--ids=id1,id2] --verify
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_DIR = join(ROOT, 'skills');

// Profile locations are verified against the official documentation linked in
// docs/agent-compatibility.md. Use --dest for any client without a profile.
const PROFILES = {
  universal: {
    aliases: ['agents', 'agent-skills', 'agent-skills-standard'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://agentskills.io/client-implementation/adding-skills-support',
    note: 'Shared Agent Skills path read by many compatible clients.',
  },
  opencode: {
    aliases: [],
    project: '.opencode/skills',
    global: '~/.config/opencode/skills',
    docs: 'https://opencode.ai/docs/skills/',
  },
  claude: {
    aliases: ['claude-code'],
    project: '.claude/skills',
    global: '~/.claude/skills',
    docs: 'https://code.claude.com/docs/en/skills',
  },
  codex: {
    aliases: ['openai-codex', 'chatgpt-codex'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://developers.openai.com/codex/skills',
    note: 'Codex CLI 0.176+ hides descriptions from its initial skill list; see docs/agent-compatibility.md.',
  },
  kiro: {
    aliases: ['kiro-cli', 'kiro-ide'],
    project: '.kiro/skills',
    global: '~/.kiro/skills',
    docs: 'https://kiro.dev/docs/skills/',
    note: 'Kiro CLI 3.7.1+ also reads .agents/skills; Kiro IDE custom agents need skill:// resources.',
  },
  cursor: {
    aliases: ['cursor-ide'],
    project: '.cursor/skills',
    global: '~/.cursor/skills',
    docs: 'https://cursor.com/docs/context/skills',
    note: 'Use --agent universal to install .agents/skills, the path shared by the Cursor Agents Window and Terminal UI.',
  },
  copilot: {
    aliases: ['github-copilot', 'vscode', 'copilot-vscode', 'vs-code'],
    project: '.github/skills',
    global: '~/.copilot/skills',
    docs: 'https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills',
    note: 'GitHub Copilot and VS Code agent mode also read .agents/skills and .claude/skills.',
  },
  gemini: {
    aliases: ['gemini-cli', 'google-gemini'],
    project: '.gemini/skills',
    global: '~/.gemini/skills',
    docs: 'https://geminicli.com/docs/cli/skills/',
    note: 'Gemini CLI also reads .agents/skills, which takes precedence over .gemini/skills.',
  },
  qwen: {
    aliases: ['qwen-code'],
    project: '.qwen/skills',
    global: '~/.qwen/skills',
    docs: 'https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/',
  },
  cline: {
    aliases: [],
    project: '.cline/skills',
    global: '~/.cline/skills',
    docs: 'https://docs.cline.bot/customization/skills',
  },
  roo: {
    aliases: ['roo-code', 'roocode'],
    project: '.roo/skills',
    global: '~/.roo/skills',
    docs: 'https://docs.roocode.com/features/skills',
  },
  kilo: {
    aliases: ['kilocode', 'kilo-code'],
    project: '.kilo/skills',
    global: '~/.kilo/skills',
    docs: 'https://kilo.ai/docs/customize/skills',
  },
  factory: {
    aliases: ['droid', 'factory-droid'],
    project: '.factory/skills',
    global: '~/.factory/skills',
    docs: 'https://docs.factory.ai/harness/skills',
  },
  devin: {
    aliases: ['devin-local', 'windsurf'],
    project: '.devin/skills',
    global: '~/.config/devin/skills',
    docs: 'https://docs.devin.ai/desktop/devin-local/customizations',
    note: 'Devin Desktop, Devin CLI, and Windsurf also read the legacy .windsurf/skills and shared .agents/skills paths.',
  },
  junie: {
    aliases: ['jetbrains-junie'],
    project: '.junie/skills',
    global: '~/.junie/skills',
    docs: 'https://junie.jetbrains.com/docs/agent-skills.html',
  },
  augment: {
    aliases: ['auggie', 'augment-code', 'augment-cli'],
    project: '.augment/skills',
    global: '~/.augment/skills',
    docs: 'https://docs.augmentcode.com/cli/skills',
  },
  letta: {
    aliases: ['letta-code'],
    project: '.agents/skills',
    global: '~/.letta/skills',
    docs: 'https://docs.letta.com/configuration/skills',
  },
  commandcode: {
    aliases: ['command-code'],
    project: '.commandcode/skills',
    global: '~/.commandcode/skills',
    docs: 'https://commandcode.ai/docs/skills',
  },
  amp: {
    aliases: ['ampcode'],
    project: '.agents/skills',
    global: '~/.config/agents/skills',
    docs: 'https://ampcode.com/docs/customize/skills',
  },
  goose: {
    aliases: ['block-goose'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://goose-docs.ai/docs/guides/context-engineering/using-skills/',
  },
  openhands: {
    aliases: ['open-hands'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://docs.openhands.dev/overview/skills',
  },
  vibe: {
    aliases: ['mistral-vibe', 'mistral'],
    project: '.vibe/skills',
    global: '~/.vibe/skills',
    docs: 'https://docs.mistral.ai/vibe/code/cli/skills',
  },
  warp: {
    aliases: ['warp-terminal'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://docs.warp.dev/agents/capabilities/skills/',
  },
  openclaw: {
    aliases: ['open-claw'],
    project: '.agents/skills',
    global: '~/.agents/skills',
    docs: 'https://docs.openclaw.ai/tools/skills',
    note: 'When OPENCLAW_STATE_DIR is not ~/.openclaw, OpenClaw does not load ~/.agents/skills.',
  },
};

const PROFILE_ALIASES = new Map();
for (const [id, profile] of Object.entries(PROFILES)) {
  for (const alias of profile.aliases) {
    if (PROFILES[alias] || PROFILE_ALIASES.has(alias)) throw new Error(`Duplicate profile alias: ${alias}`);
    PROFILE_ALIASES.set(alias, id);
  }
}

const HELP = `Website Production Skills installer (Agent Skills standard)

Usage:
  node scripts/install-suite.mjs --list
  node scripts/install-suite.mjs --list-agents
  node scripts/install-suite.mjs --agent <profile> [--scope project|global] [--ids=id1,id2] [--force] [--dry-run]
  node scripts/install-suite.mjs --dest <skills-dir> [--ids=id1,id2] [--force] [--dry-run]
  node scripts/install-suite.mjs (--agent <profile> | --dest <skills-dir>) [--ids=id1,id2] --verify

Options:
  --agent <profile>   Agent profile such as opencode, claude, codex, kiro, cursor, or copilot.
                      Aliases are accepted; run --list-agents to see every profile.
  --scope <scope>     project (default, relative to the current directory) or global (home directory).
  --dest <dir>        Custom skills directory for any client without a built-in profile.
  --ids=<a,b>         Comma-separated skill IDs to install or verify (default: all 26).
  --force             Replace existing skill folders; each swap is verified before completion.
  --dry-run           Show planned changes without creating or modifying files.
  --verify            Check installed copies against the source suite without writing files.
  --list              List skills with SKILL.md and description token estimates.
  --list-agents       List built-in agent profiles, project/global paths, and aliases.
  --help              Show this help.

Examples:
  node scripts/install-suite.mjs --agent opencode --ids=web-orchestrator,web-seo
  node scripts/install-suite.mjs --agent claude-code --scope global --ids=web-orchestrator
  node scripts/install-suite.mjs --agent codex --dry-run
  node scripts/install-suite.mjs --agent kiro --verify
  node scripts/install-suite.mjs --dest .my-agent/skills --ids=web-accessibility

Docs and official sources: docs/agent-compatibility.md`;

const BOOL_FLAGS = new Set(['list', 'list-agents', 'force', 'dry-run', 'verify', 'help']);
const VALUE_FLAGS = new Set(['agent', 'scope', 'dest', 'ids']);

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const flags = {};
  if (argv.includes('-h')) flags.help = true;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h') continue;
    if (!arg.startsWith('--')) fail(`Unexpected argument: ${arg}`);
    const eq = arg.indexOf('=');
    const key = eq >= 0 ? arg.slice(2, eq) : arg.slice(2);
    let value = eq >= 0 ? arg.slice(eq + 1) : undefined;
    if (!BOOL_FLAGS.has(key) && !VALUE_FLAGS.has(key)) fail(`Unknown option: --${key}. Run --help.`);
    if (BOOL_FLAGS.has(key)) {
      if (value !== undefined) fail(`Option --${key} does not take a value.`);
      flags[key] = true;
      continue;
    }
    if (value === undefined) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) fail(`Option --${key} needs a value.`);
      value = argv[++i];
    }
    if (!value) fail(`Option --${key} needs a non-empty value.`);
    flags[key] = value;
  }
  return flags;
}

function estimateTokens(text) {
  // Normalize line endings so estimates are identical on Windows, Linux, and macOS.
  const normalized = text.replace(/\r\n/g, '\n');
  const cjk = (normalized.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
  return cjk + Math.ceil((normalized.length - cjk) / 4);
}

function parseFrontmatter(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const match = clean.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    data[kv[1]] = value;
  }
  return data;
}

function profileList() {
  return readdirSync(SUITE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(SUITE_DIR, entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
    .sort();
}

function listSkills() {
  const ids = profileList();
  console.log(`Available production skills (${ids.length}):`);
  let descTotal = 0;
  for (const id of ids) {
    const text = readFileSync(join(SUITE_DIR, id, 'SKILL.md'), 'utf8');
    const tokens = estimateTokens(text);
    const descTokens = estimateTokens(parseFrontmatter(text).description || '');
    descTotal += descTokens;
    console.log(`  ${id.padEnd(34)} SKILL.md ~${String(tokens).padStart(4)} tok   description ~${String(descTokens).padStart(2)} tok`);
  }
  console.log(`\nAll descriptions cost ~${descTotal} tokens per agent step when every skill is installed.`);
}

function listAgents() {
  const entries = Object.entries(PROFILES).map(([id, profile]) => ({
    profile: id,
    project: profile.project,
    global: profile.global,
    aliases: profile.aliases.join(', '),
  }));
  const headers = { profile: 'PROFILE', project: 'PROJECT PATH', global: 'GLOBAL PATH', aliases: 'ALIASES' };
  const widths = {
    profile: Math.max(headers.profile.length, ...entries.map((entry) => entry.profile.length)),
    project: Math.max(headers.project.length, ...entries.map((entry) => entry.project.length)),
    global: Math.max(headers.global.length, ...entries.map((entry) => entry.global.length)),
  };
  const row = (values) => [
    values.profile.padEnd(widths.profile),
    values.project.padEnd(widths.project),
    values.global.padEnd(widths.global),
    values.aliases,
  ].join('  ').trimEnd();
  console.log(`Agent install profiles (${entries.length}):\n`);
  console.log(row(headers));
  for (const entry of entries) console.log(row(entry));
  console.log('\nAliases are accepted by --agent (for example: --agent claude-code).');
  console.log('For any other client, pass its documented skills directory with --dest <dir>.');
  console.log('Per-agent notes, quirks, and official sources: docs/agent-compatibility.md');
}

function resolveProfile(name) {
  const key = String(name).trim().toLowerCase();
  if (PROFILES[key]) return key;
  if (PROFILE_ALIASES.has(key)) return PROFILE_ALIASES.get(key);
  return null;
}

function resolveTarget(flags) {
  if (flags.agent && flags.dest) fail('Use either --agent or --dest, not both. --dest is the custom-directory fallback.');
  if (!flags.agent && !flags.dest) fail('Specify an agent with --agent <profile>, or a custom target with --dest <skills-dir>. Run --help for examples.');
  if (flags.scope && flags.dest) fail('--scope applies only to --agent. A --dest path already includes its scope.');

  const scope = Object.hasOwn(flags, 'scope') ? String(flags.scope).toLowerCase() : 'project';
  if (!['project', 'global'].includes(scope)) fail(`Invalid --scope "${flags.scope}". Use project or global.`);

  if (flags.agent) {
    const profileId = resolveProfile(flags.agent);
    if (!profileId) {
      fail(`Unknown agent profile "${flags.agent}". Run --list-agents to see ${Object.keys(PROFILES).length} profiles, or use --dest <skills-dir> for a custom client.`);
    }
    const profile = PROFILES[profileId];
    const raw = scope === 'global' ? profile.global : profile.project;
    if (!raw) fail(`Profile "${profileId}" does not define a ${scope} scope.`);
    const target = raw.startsWith('~/') ? join(homedir(), raw.slice(2)) : isAbsolute(raw) ? raw : resolve(process.cwd(), raw);
    return { target: resolve(target), profileId, scope, raw, note: profile.note || '' };
  }

  return { target: resolve(process.cwd(), String(flags.dest)), profileId: null, scope: 'custom', raw: String(flags.dest), note: '' };
}

function listRelativeFiles(dir, base = dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) listRelativeFiles(full, base, out);
    else if (entry.isFile() || entry.isSymbolicLink()) out.push(relative(base, full).split(sep).join('/'));
  }
  return out;
}

function verifyTree(sourceDir, destDir) {
  if (!existsSync(destDir) || !statSync(destDir).isDirectory()) {
    return { ok: false, files: 0, missing: ['(skill directory missing)'], mismatched: [] };
  }
  const missing = [];
  const mismatched = [];
  let files = 0;
  for (const rel of listRelativeFiles(sourceDir)) {
    const srcFile = join(sourceDir, ...rel.split('/'));
    const destFile = join(destDir, ...rel.split('/'));
    if (!existsSync(destFile) || !statSync(destFile).isFile()) {
      missing.push(rel);
      continue;
    }
    if (!readFileSync(srcFile).equals(readFileSync(destFile))) mismatched.push(rel);
    files++;
  }
  return { ok: missing.length === 0 && mismatched.length === 0, files, missing, mismatched };
}

function formatProblems(result) {
  const parts = [];
  if (result.missing.length) parts.push(`missing: ${result.missing.join(', ')}`);
  if (result.mismatched.length) parts.push(`changed: ${result.mismatched.join(', ')}`);
  return parts.join('; ');
}

function assertTree(id, sourceDir, destDir, label) {
  const result = verifyTree(sourceDir, destDir);
  if (!result.ok) throw new Error(`${label} verification failed for ${id} (${formatProblems(result)})`);
  return result.files;
}

let tempCounter = 0;

function installOne(id, destRoot, force) {
  const sourceDir = join(SUITE_DIR, id);
  const destDir = join(destRoot, id);
  if (existsSync(destDir) && !force) return { status: 'skipped', files: 0 };

  const hadExisting = existsSync(destDir);
  const nonce = `${process.pid}-${Date.now()}-${++tempCounter}`;
  const stageDir = join(destRoot, `.${id}.tmp-${nonce}`);
  const backupDir = join(destRoot, `.${id}.bak-${nonce}`);
  let movedExisting = false;
  let movedNew = false;

  try {
    cpSync(sourceDir, stageDir, { recursive: true, force: false, errorOnExist: true });
    assertTree(id, sourceDir, stageDir, 'staged copy');

    if (hadExisting) {
      renameSync(destDir, backupDir);
      movedExisting = true;
    }
    renameSync(stageDir, destDir);
    movedNew = true;

    try {
      assertTree(id, sourceDir, destDir, 'installed copy');
    } catch (verifyError) {
      if (movedNew && existsSync(destDir)) rmSync(destDir, { recursive: true, force: true });
      movedNew = false;
      if (movedExisting && existsSync(backupDir) && !existsSync(destDir)) {
        renameSync(backupDir, destDir);
        movedExisting = false;
      }
      throw verifyError;
    }

    if (movedExisting) {
      try {
        rmSync(backupDir, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error(`Warning: could not remove backup ${backupDir}: ${cleanupError.message}`);
      }
      movedExisting = false;
    }

    return { status: hadExisting ? 'replaced' : 'installed', files: listRelativeFiles(destDir).length };
  } catch (error) {
    if (existsSync(stageDir)) {
      try { rmSync(stageDir, { recursive: true, force: true }); } catch { /* best-effort cleanup */ }
    }
    if (movedExisting && existsSync(backupDir) && !existsSync(destDir)) {
      try { renameSync(backupDir, destDir); } catch { /* preserve original error */ }
    }
    throw error;
  }
}

function runVerify(destRoot, requestedIds, allIds) {
  if (!existsSync(destRoot) || !statSync(destRoot).isDirectory()) {
    fail(`Destination skills directory does not exist: ${destRoot}`);
  }
  let targets;
  if (requestedIds) {
    targets = requestedIds;
  } else {
    targets = allIds.filter((id) => existsSync(join(destRoot, id)));
    if (!targets.length) fail(`No installed suite skills found in ${destRoot}. Name specific skills with --ids or install first.`);
  }

  let failed = 0;
  let files = 0;
  for (const id of targets) {
    const result = verifyTree(join(SUITE_DIR, id), join(destRoot, id));
    if (result.ok) {
      files += result.files;
      console.log(`[ok] ${id} (${result.files} file(s) match)`);
    } else {
      failed++;
      console.log(`[failed] ${id} - ${formatProblems(result)}`);
    }
  }
  console.log(`\nVerification: ${targets.length - failed}/${targets.length} skill(s) match the source suite (${files} file(s) checked).`);
  process.exit(failed ? 1 : 0);
}

const flags = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log(HELP);
  process.exit(0);
}
if (flags['list-agents']) {
  listAgents();
  process.exit(0);
}
if (flags.list) {
  listSkills();
  process.exit(0);
}
if (flags.verify && flags['dry-run']) fail('Use either --verify or --dry-run, not both.');
if (flags.verify && flags.force) fail('--verify does not modify files; remove --force.');

const allIds = profileList();
if (allIds.length === 0) fail(`No skills with SKILL.md found under ${SUITE_DIR}`);
const explicitIds = flags.ids
  ? [...new Set(String(flags.ids).split(',').map((id) => id.trim()).filter(Boolean))]
  : null;
if (flags.ids) {
  if (!explicitIds.length) fail('--ids needs at least one skill ID.');
  const unknown = explicitIds.filter((id) => !allIds.includes(id));
  if (unknown.length) fail(`Unknown skill id(s): ${unknown.join(', ')}. Run --list to see valid IDs.`);
}

const destination = resolveTarget(flags);
const destRoot = destination.target;

if (flags.verify) {
  console.log(`Verifying ${destRoot}`);
  runVerify(destRoot, explicitIds, allIds);
}

const selected = explicitIds || allIds;
const selectedDescTokens = selected.reduce((total, id) => {
  const text = readFileSync(join(SUITE_DIR, id, 'SKILL.md'), 'utf8');
  return total + estimateTokens(parseFrontmatter(text).description || '');
}, 0);

if (destination.profileId) {
  console.log(`Agent profile: ${destination.profileId} (${destination.scope} scope: ${destination.raw})`);
  if (destination.note) console.log(`Note: ${destination.note}`);
}
console.log(`Target skills directory: ${destRoot}`);
if (existsSync(destRoot) && !statSync(destRoot).isDirectory()) fail(`Target exists but is not a directory: ${destRoot}`);

if (flags['dry-run']) {
  let toInstall = 0;
  let toReplace = 0;
  let toSkip = 0;
  for (const id of selected) {
    const exists = existsSync(join(destRoot, id));
    const action = !exists ? 'install' : flags.force ? 'replace' : 'skip';
    if (action === 'install') toInstall++;
    else if (action === 'replace') toReplace++;
    else toSkip++;
    console.log(`[dry-run] ${action.padEnd(7)} ${id} -> ${join(destRoot, id)}`);
  }
  console.log(`\nDry run: would install ${toInstall}, replace ${toReplace}, and skip ${toSkip} skill(s). No files were changed.`);
  console.log(`Always-on description overhead for selected skills: ~${selectedDescTokens} tokens per step.`);
  process.exit(0);
}

mkdirSync(destRoot, { recursive: true });
let installed = 0;
let replaced = 0;
let skipped = 0;
let verifiedFiles = 0;
let failedInstall = false;

for (const id of selected) {
  try {
    const result = installOne(id, destRoot, Boolean(flags.force));
    const destDir = join(destRoot, id);
    if (result.status === 'skipped') {
      skipped++;
      console.log(`[skip] ${id} already exists (use --force to replace)`);
    } else if (result.status === 'replaced') {
      replaced++;
      verifiedFiles += result.files;
      console.log(`[replaced+verified] ${id} -> ${destDir} (${result.files} file(s))`);
    } else {
      installed++;
      verifiedFiles += result.files;
      console.log(`[installed+verified] ${id} -> ${destDir} (${result.files} file(s))`);
    }
  } catch (error) {
    failedInstall = true;
    console.error(`[failed] ${id}: ${error.message}`);
    break;
  }
}

console.log(`\nInstalled ${installed}, replaced ${replaced}, skipped ${skipped} skill(s); verified ${verifiedFiles} file(s) in written skills.`);
console.log(`Always-on description overhead for selected skills: ~${selectedDescTokens} tokens per step.`);
if (!flags.force && skipped > 0) console.log('Re-run with --force to replace existing skill folders.');
if (failedInstall) process.exit(1);
