#!/usr/bin/env node
// Functional smoke tests for the helper scripts shipped inside the production skill suite.
// Usage: node scripts/test-suite-tools.mjs
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const A11Y = join(ROOT, 'skills', 'web-accessibility', 'scripts', 'scan-html-a11y.mjs');
const SEO = join(ROOT, 'skills', 'web-seo', 'scripts', 'scan-html-seo.mjs');

const BAD_HTML = `<!doctype html>
<html>
<head><title></title></head>
<body>
<img src="a.png">
<a href="/x"><span> </span></a>
<button><svg></svg></button>
<input type="email" id="email">
<div tabindex="3">bad</div>
<iframe src="https://example.com"></iframe>
</body>
</html>
`;

const GOOD_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Book a Physiotherapy Appointment | Clinic Name</title>
  <meta name="description" content="Book physiotherapy in District 3 with licensed clinicians. Choose a time online and receive confirmation by email.">
  <link rel="canonical" href="https://example.com/physio">
  <meta property="og:title" content="Book Physiotherapy">
  <meta property="og:image" content="https://example.com/og.png">
</head>
<body>
<main><h1>Physiotherapy</h1>
<img src="hero.png" alt="Clinician treating a patient">
<a href="/book">Book appointment</a>
<button type="button">Open menu</button>
<label for="email">Email</label><input type="email" id="email">
<iframe src="https://example.com/map" title="Clinic map"></iframe>
</main>
</body>
</html>
`;

const workDir = mkdtempSync(join(tmpdir(), 'web-suite-tools-'));
const badFile = join(workDir, 'bad.html');
const goodFile = join(workDir, 'good.html');
writeFileSync(badFile, BAD_HTML, 'utf8');
writeFileSync(goodFile, GOOD_HTML, 'utf8');

function run(script, file) {
  const res = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
  return { status: res.status, output: `${res.stdout || ''}${res.stderr || ''}` };
}

const cases = [
  { name: 'a11y-bad', script: A11Y, file: badFile, expectStatus: 1, expect: ['html-lang', 'document-title', 'img-alt', 'iframe-title', 'link-name', 'button-name', 'form-label', 'positive-tabindex'] },
  { name: 'a11y-good', script: A11Y, file: goodFile, expectStatus: 0, expect: ['0 error(s)'] },
  { name: 'seo-bad', script: SEO, file: badFile, expectStatus: 1, expect: ['title', 'meta-description', 'canonical', 'og-title', 'og-image', 'html-lang', 'h1', 'img-alt', 'viewport'] },
  { name: 'seo-good', script: SEO, file: goodFile, expectStatus: 0, expect: ['0 error(s)'] },
];

const results = [];
try {
  for (const c of cases) {
    const r = run(c.script, c.file);
    const missing = c.expect.filter((token) => !r.output.includes(token));
    const ok = r.status === c.expectStatus && missing.length === 0;
    results.push({ name: c.name, ok, exitCode: r.status, expectedExit: c.expectStatus, missing });
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${c.name} (exit ${r.status})${missing.length ? ` missing: ${missing.join(', ')}` : ''}`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok).length;
const report = { generatedAt: new Date().toISOString(), passed: results.length - failed, failed, results };
const outDir = join(ROOT, 'eval');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'suite-tools-test.json'), JSON.stringify(report, null, 2));
console.log(`\nTool tests: ${report.passed}/${results.length} passed. Report: eval/suite-tools-test.json`);
process.exit(failed ? 1 : 0);
