#!/usr/bin/env node
// Analyze skill descriptions: token budget, length, trigger boundaries, and pairwise overlap.
// Usage: node scripts/analyze-descriptions.mjs [--limit <tokens>] [--json]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_DIR = join(ROOT, 'skills');
const DEFAULT_LIMIT = 1300;
const SIMILARITY_WARN = 0.3;

const args = process.argv.slice(2);
let limit = DEFAULT_LIMIT;
let asJson = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--limit') {
    limit = Number(args[++i]);
    if (!Number.isFinite(limit) || limit <= 0) {
      console.error('Error: --limit must be a positive number.');
      process.exit(2);
    }
  } else if (args[i] === '--json') {
    asJson = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log('Usage: node scripts/analyze-descriptions.mjs [--limit <tokens>] [--json]');
    process.exit(0);
  } else {
    console.error(`Error: unknown option ${args[i]}`);
    process.exit(2);
  }
}

// Same rough estimate used by the suite validator: about 4 characters per token.
const estimateTokens = (text) => Math.ceil(text.replace(/\r\n/g, '\n').length / 4);

function parseDescription(text) {
  const m = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^description:\s*(.*)$/);
    if (kv) return kv[1].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return null;
}

if (!existsSync(SUITE_DIR)) {
  console.error(`Suite directory not found: ${SUITE_DIR}`);
  process.exit(2);
}

const skills = [];
for (const entry of readdirSync(SUITE_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const file = join(SUITE_DIR, entry.name, 'SKILL.md');
  if (!existsSync(file)) continue;
  const description = parseDescription(readFileSync(file, 'utf8'));
  if (description === null) {
    skills.push({ id: entry.name, description: '', tokens: 0, missing: true });
    continue;
  }
  skills.push({
    id: entry.name,
    description,
    tokens: estimateTokens(description),
    hasTrigger: /^Use when\b/i.test(description),
    hasBoundary: /\bSkip\s+(when|for)\b/i.test(description),
  });
}
skills.sort((a, b) => b.tokens - a.tokens);

const sorted = skills.map((s) => s.tokens).sort((a, b) => a - b);
const total = sorted.reduce((a, b) => a + b, 0);
const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
const max = sorted[sorted.length - 1] || 0;

const words = (text) => new Set(text.toLowerCase().match(/[a-z0-9]+/g) || []);
const sets = new Map(skills.map((s) => [s.id, words(s.description)]));
const similar = [];
for (let i = 0; i < skills.length; i++) {
  for (let j = i + 1; j < skills.length; j++) {
    const a = sets.get(skills[i].id);
    const b = sets.get(skills[j].id);
    let inter = 0;
    for (const w of a) if (b.has(w)) inter++;
    const score = inter / (a.size + b.size - inter || 1);
    if (score >= SIMILARITY_WARN) similar.push({ a: skills[i].id, b: skills[j].id, score: Math.round(score * 1000) / 1000 });
  }
}
similar.sort((x, y) => y.score - x.score);

const overBudget = total > limit;
const problems = skills.filter((s) => s.missing || !s.hasTrigger || !s.hasBoundary);

if (asJson) {
  console.log(JSON.stringify({ limit, total, median, max, overBudget, skills, similar, problems: problems.map((s) => s.id) }, null, 2));
} else {
  console.log(`Descriptions: ${skills.length} skills, ~${total} tokens total (limit ${limit}), median ~${median}, max ~${max}`);
  console.log(`Budget: ${overBudget ? `OVER by ~${total - limit} tokens` : `~${limit - total} tokens headroom`}`);
  console.log('');
  for (const s of skills) {
    const flags = [s.missing ? 'MISSING' : '', s.hasTrigger === false ? 'no-Use-when' : '', s.hasBoundary === false ? 'no-Skip' : ''].filter(Boolean).join(',');
    console.log(`  ${s.id.padEnd(32)} ~${String(s.tokens).padStart(3)}${flags ? `  [${flags}]` : ''}`);
  }
  if (similar.length) {
    console.log('\nOverlapping descriptions (review for trigger confusion):');
    for (const p of similar) console.log(`  ${p.score}  ${p.a} <-> ${p.b}`);
  } else {
    console.log('\nNo description pairs above the similarity threshold.');
  }
}

process.exit(overBudget || problems.length ? 1 : 0);
