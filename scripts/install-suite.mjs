#!/usr/bin/env node
// Install the original production skill suite into an OpenCode/Claude-compatible skills folder.
// Usage:
//   node scripts/install-suite.mjs --list
//   node scripts/install-suite.mjs --dest <dir> [--ids=web-orchestrator,web-frontend-engineering] [--force]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_DIR = join(ROOT, 'skills');

function estimateTokens(text) {
  const cjk = (text.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
  return cjk + Math.ceil((text.length - cjk) / 4);
}

function extractDescription(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return '';
  const line = m[1].split(/\r?\n/).find((l) => /^description:\s*/.test(l));
  return line ? line.replace(/^description:\s*/, '').trim() : '';
}

const args = process.argv.slice(2);
const flags = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (!a.startsWith('--')) continue;
  const [k, ...rest] = a.replace(/^--/, '').split('=');
  if (rest.length) flags[k] = rest.join('=');
  else if (['dest', 'ids'].includes(k) && i + 1 < args.length) flags[k] = args[++i];
  else flags[k] = true;
}

const ids = readdirSync(SUITE_DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && existsSync(join(SUITE_DIR, e.name, 'SKILL.md')))
  .map((e) => e.name)
  .sort();

if (flags.list) {
  console.log(`Available production skills (${ids.length}):`);
  let descTotal = 0;
  for (const id of ids) {
    const text = readFileSync(join(SUITE_DIR, id, 'SKILL.md'), 'utf8');
    const tokens = estimateTokens(text);
    const descTokens = estimateTokens(extractDescription(text));
    descTotal += descTokens;
    console.log(`  ${id.padEnd(34)} body ~${String(tokens).padStart(4)} tok   description ~${String(descTokens).padStart(2)} tok`);
  }
  console.log(`\nAll descriptions cost ~${descTotal} tokens per agent step when every skill is installed.`);
  process.exit(0);
}

if (!flags.dest || flags.dest === true) {
  console.error('Usage: node scripts/install-suite.mjs --dest <skills-dir> [--ids=id1,id2] [--force]');
  console.error('       node scripts/install-suite.mjs --list');
  process.exit(1);
}

const selected = flags.ids && flags.ids !== true ? String(flags.ids).split(',').map((s) => s.trim()).filter(Boolean) : ids;
const unknown = selected.filter((id) => !ids.includes(id));
if (unknown.length) {
  console.error(`Unknown skill id(s): ${unknown.join(', ')}`);
  process.exit(1);
}

const destRoot = resolve(process.cwd(), String(flags.dest));
mkdirSync(destRoot, { recursive: true });
let installed = 0;
let skipped = 0;
let descTokensTotal = 0;
for (const id of selected) {
  const src = join(SUITE_DIR, id);
  const dest = join(destRoot, id);
  if (existsSync(dest)) {
    if (!flags.force) {
      console.log(`[skip] ${id} already exists (use --force to overwrite)`);
      skipped++;
      continue;
    }
    rmSync(dest, { recursive: true, force: true });
  }
  cpSync(src, dest, { recursive: true });
  const text = readFileSync(join(dest, 'SKILL.md'), 'utf8');
  descTokensTotal += estimateTokens(extractDescription(text));
  console.log(`[installed] ${id} -> ${dest}`);
  installed++;
}
console.log(`\nInstalled ${installed} skill(s), skipped ${skipped}. Always-on description overhead: ~${descTokensTotal} tokens per step.`);
if (!flags.force && skipped > 0) console.log('Re-run with --force to replace existing skill folders.');
