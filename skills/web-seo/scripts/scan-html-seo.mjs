#!/usr/bin/env node
// Static HTML SEO pre-scan. Heuristics only; verify rendered output and structured data separately.
// Usage: node scan-html-seo.mjs <file-or-dir> [...more paths]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const SKIP = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.next', '.nuxt']);
const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node scan-html-seo.mjs <file-or-dir> [...]');
  process.exit(args.length ? 0 : 1);
}

function collect(target, out = []) {
  const st = statSync(target);
  if (st.isFile()) {
    if (extname(target).toLowerCase() === '.html') out.push(target);
    return out;
  }
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = join(target, entry.name);
    if (entry.isDirectory()) collect(full, out);
    else if (entry.isFile() && extname(entry.name).toLowerCase() === '.html') out.push(full);
  }
  return out;
}

const lineAt = (text, index) => text.slice(0, index).split(/\r?\n/).length;
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

function scanHtml(file) {
  const html = readFileSync(file, 'utf8');
  const findings = [];
  const add = (rule, line, message, level = 'warn') => findings.push({ rule, line, message, level });
  const head = html;

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = title ? decode(title[1]) : '';
  if (!titleText) add('title', 1, 'Missing or empty <title>.', 'error');
  else if (titleText.length < 15 || titleText.length > 65) add('title-length', lineAt(html, title.index), `Title length is ${titleText.length} chars (aim 30-60).`);

  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const name = (attr(m[0], 'name') || '').toLowerCase();
    const prop = (attr(m[0], 'property') || '').toLowerCase();
    if (name === 'description') {
      const desc = decode(attr(m[0], 'content') || '');
      if (!desc) add('meta-description', lineAt(html, m.index), 'Meta description is empty.');
      else if (desc.length < 50 || desc.length > 160) add('description-length', lineAt(html, m.index), `Meta description length is ${desc.length} chars (aim 50-160).`);
    }
    if (name === 'robots' && /noindex/i.test(attr(m[0], 'content') || '')) {
      add('noindex', lineAt(html, m.index), 'Page has meta robots noindex.', 'info');
    }
    if (prop === 'og:title' && !(attr(m[0], 'content') || '').trim()) {
      add('og-title', lineAt(html, m.index), 'Open Graph title is empty.');
    }
    if (prop === 'og:image' && !(attr(m[0], 'content') || '').trim()) {
      add('og-image', lineAt(html, m.index), 'Open Graph image is empty.');
    }
  }
  if (!/<meta\b[^>]*name\s*=\s*["']description["']/i.test(head)) add('meta-description', 1, 'Missing meta description.');
  if (!/<link\b[^>]*rel\s*=\s*["']canonical["']/i.test(head)) add('canonical', 1, 'Missing canonical link.', 'error');
  if (!/property\s*=\s*["']og:title["']/i.test(head)) add('og-title', 1, 'Missing og:title.');
  if (!/property\s*=\s*["']og:image["']/i.test(head)) add('og-image', 1, 'Missing og:image.');
  if (!/<html\b[^>]*\blang\s*=/i.test(head)) add('html-lang', 1, 'Missing lang on <html>.', 'error');

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].filter((m) => decode(m[1].replace(/<[^>]*>/g, ' ')));
  if (h1s.length === 0) add('h1', 1, 'No non-empty <h1>.', 'error');
  if (h1s.length > 1) add('h1', lineAt(html, h1s[1].index), `Multiple <h1> elements (${h1s.length}).`);

  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  const missingAlt = imgs.filter((m) => attr(m[0], 'alt') === null);
  if (missingAlt.length) add('img-alt', lineAt(html, missingAlt[0].index), `${missingAlt.length} <img> tag(s) missing alt attribute.`);

  const jsonLd = (html.match(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["']/gi) || []).length;
  if (!jsonLd && /<\/head>/i.test(html)) add('structured-data', 1, 'No JSON-LD block found (fine if not needed for this page type).', 'info');

  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(head)) add('viewport', 1, 'Missing viewport meta.', 'error');
  return findings;
}

const files = args.flatMap((a) => collect(resolve(a)));
if (!files.length) {
  console.error('No HTML files found.');
  process.exit(2);
}
let errors = 0;
let warnings = 0;
for (const file of files) {
  for (const f of scanHtml(file)) {
    if (f.level === 'error') errors++;
    else if (f.level === 'warn') warnings++;
    console.log(`${file}:${f.line}: [${f.rule}] ${f.level.toUpperCase()}: ${f.message}`);
  }
}
console.log(`\nScanned ${files.length} HTML file(s): ${errors} error(s), ${warnings} warning(s), info items excluded from count.`);
console.log('Note: static checks only; validate rendered pages, hreflang, redirects, and structured data separately.');
process.exit(errors ? 1 : 0);
