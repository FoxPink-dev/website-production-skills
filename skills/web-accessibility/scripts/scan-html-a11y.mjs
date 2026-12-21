#!/usr/bin/env node
// Lightweight HTML accessibility pre-scan. Not a replacement for axe or manual testing.
// Usage: node scan-html-a11y.mjs <file-or-dir> [...more paths]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const SKIP = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.next', '.nuxt']);
const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node scan-html-a11y.mjs <file-or-dir> [...]');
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

const stripTags = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
const lineAt = (text, index) => text.slice(0, index).split(/\r?\n/).length;
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
};

function scanHtml(file) {
  const html = readFileSync(file, 'utf8');
  const findings = [];
  const add = (rule, line, message, level = 'error') => findings.push({ rule, line, message, level });

  const htmlTag = html.match(/<html\b[^>]*>/i);
  if (!htmlTag) add('html-lang', 1, 'Missing <html> element.');
  else if (!attr(htmlTag[0], 'lang')) add('html-lang', lineAt(html, htmlTag.index), '<html> is missing a lang attribute.');

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!title || !title[1].trim()) add('document-title', 1, 'Missing or empty <title>.');

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].filter((m) => stripTags(m[1]));
  if (h1s.length === 0) add('heading-one', 1, 'No non-empty <h1> found.', 'warn');
  if (h1s.length > 1) add('heading-one', lineAt(html, h1s[1].index), `Multiple <h1> elements (${h1s.length}).`, 'warn');

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (attr(m[0], 'alt') === null) add('img-alt', lineAt(html, m.index), '<img> is missing an alt attribute.');
  }
  for (const m of html.matchAll(/<iframe\b[^>]*>/gi)) {
    if (!attr(m[0], 'title')) add('iframe-title', lineAt(html, m.index), '<iframe> is missing a title attribute.');
  }
  for (const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const tag = m[0].slice(0, m[0].indexOf('>') + 1);
    const name = stripTags(m[1]) || attr(tag, 'aria-label') || attr(tag, 'aria-labelledby') || attr(tag, 'title');
    const hasImageAlt = /<img\b[^>]*\balt\s*=\s*("([^"]+)"|'([^']+)')/i.test(m[1]);
    if (!name && !hasImageAlt) add('link-name', lineAt(html, m.index), '<a> has no discernible text or accessible name.');
  }
  for (const m of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
    const tag = m[0].slice(0, m[0].indexOf('>') + 1);
    const name = stripTags(m[1]) || attr(tag, 'aria-label') || attr(tag, 'aria-labelledby') || attr(tag, 'title');
    if (!name) add('button-name', lineAt(html, m.index), '<button> has no discernible text or accessible name.');
  }

  const labelFor = new Set([...html.matchAll(/<label\b[^>]*\bfor\s*=\s*("([^"]*)"|'([^']*)')/gi)].map((m) => m[2] ?? m[3]));
  for (const m of html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)) {
    const tag = m[0];
    const type = (attr(tag, 'type') || '').toLowerCase();
    if (m[1].toLowerCase() === 'input' && ['hidden', 'submit', 'reset', 'button', 'image'].includes(type)) continue;
    const id = attr(tag, 'id');
    const labelled = (id && labelFor.has(id)) || attr(tag, 'aria-label') || attr(tag, 'aria-labelledby') || attr(tag, 'title');
    if (!labelled) add('form-label', lineAt(html, m.index), `<${m[1].toLowerCase()}> has no associated <label for> or ARIA label.`);
  }

  for (const m of html.matchAll(/<[^>]+\btabindex\s*=\s*["']?([1-9]\d*)["']?[^>]*>/gi)) {
    add('positive-tabindex', lineAt(html, m.index), `Positive tabindex="${m[1]}" breaks natural focus order.`);
  }
  for (const m of html.matchAll(/<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/gi)) {
    const content = attr(m[0], 'content') || '';
    if (/user-scalable\s*=\s*(no|0)/i.test(content) || /maximum-scale\s*=\s*(1(\.0+)?)(\s|,|$)/i.test(content)) {
      add('zoom-disabled', lineAt(html, m.index), 'Viewport meta restricts user zoom.');
    }
  }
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
    else warnings++;
    console.log(`${file}:${f.line}: [${f.rule}] ${f.level.toUpperCase()}: ${f.message}`);
  }
}
console.log(`\nScanned ${files.length} HTML file(s): ${errors} error(s), ${warnings} warning(s).`);
console.log('Note: automated pre-scan only; complete manual keyboard and screen-reader checks.');
process.exit(errors ? 1 : 0);
