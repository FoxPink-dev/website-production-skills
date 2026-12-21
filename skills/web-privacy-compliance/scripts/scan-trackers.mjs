#!/usr/bin/env node
// Heuristic scan for third-party trackers and whether they appear consent-gated.
// Usage: node scan-trackers.mjs <file-or-dir> [...]
// Exit codes: 0 = no ungated tracker, 1 = ungated tracker found, 2 = usage error.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const EXTS = new Set(['.html', '.htm', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', 'vendor']);

const SIGNATURES = [
  { name: 'Google Tag Manager', category: 'marketing', re: /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/ },
  { name: 'Google Analytics (gtag)', category: 'analytics', re: /googletagmanager\.com\/gtag\/js|gtag\(\s*['"]config['"]|G-[A-Z0-9]{6,}/ },
  { name: 'Google Analytics (legacy)', category: 'analytics', re: /google-analytics\.com\/analytics\.js|ga\(\s*['"]create['"]/ },
  { name: 'Meta Pixel', category: 'marketing', re: /connect\.facebook\.net|fbevents\.js|fbq\(\s*['"]init['"]/ },
  { name: 'Hotjar', category: 'analytics', re: /static\.hotjar\.com|hj\(\s*['"]/ },
  { name: 'Segment', category: 'analytics', re: /cdn\.segment\.(com|io)|analytics\.load\(/ },
  { name: 'Mixpanel', category: 'analytics', re: /cdn\.mxpnl\.com|mixpanel\.init\(/ },
  { name: 'Amplitude', category: 'analytics', re: /cdn\.amplitude\.com|amplitude\.getInstance\(/ },
  { name: 'Microsoft Clarity', category: 'analytics', re: /clarity\.ms\/tag|clarity\(\s*['"]/ },
  { name: 'TikTok Pixel', category: 'marketing', re: /analytics\.tiktok\.com|ttq\.load\(/ },
  { name: 'LinkedIn Insight', category: 'marketing', re: /snap\.licdn\.com|_linkedin_partner_id/ },
  { name: 'HubSpot', category: 'marketing', re: /js\.hs-scripts\.com|js\.hsforms\.net/ },
  { name: 'Intercom', category: 'support', re: /widget\.intercom\.io|Intercom\(/ },
  { name: 'FullStory', category: 'analytics', re: /fullstory\.com\/s\/fs\.js|FS\.identify\(/ },
  { name: 'Heap', category: 'analytics', re: /cdn\.heapanalytics\.com|heap\.load\(/ },
  { name: 'Drift', category: 'support', re: /js\.driftt\.com|drift\.load\(/ },
  { name: 'Plausible', category: 'privacy-friendly', re: /plausible\.io\/js/ },
  { name: 'Matomo', category: 'self-hosted', re: /matomo\.js|piwik\.js/ },
];

const CONSENT_RE = /consent|opt(?:s|ed)?\s*[-_ ]?\s*in|cookieyes|onetrust|usercentrics|klaro|complianz|didomi|iubenda|gdpr|cookiebot/i;
const NON_ESSENTIAL = new Set(['analytics', 'marketing', 'support']);

function usage(message) {
  if (message) console.error(`Error: ${message}\n`);
  console.log('Usage: node scan-trackers.mjs <file-or-dir> [...]');
  console.log('Scans HTML/JS sources for known third-party trackers and reports whether each hit looks consent-gated.');
  console.log('Exit codes: 0 = no ungated tracker, 1 = ungated tracker found, 2 = usage error.');
  process.exit(message ? 2 : 0);
}

function collectFiles(target, out) {
  const stat = statSync(target);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(target, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectFiles(join(target, entry.name), out);
    }
  } else if (stat.isFile() && EXTS.has(extname(target).toLowerCase())) {
    out.push(target);
  }
}

const targets = process.argv.slice(2);
if (targets.includes('--help') || targets.includes('-h')) usage();
if (!targets.length) usage('provide at least one file or directory.');

const files = [];
for (const target of targets) {
  try {
    collectFiles(target, files);
  } catch {
    usage(`cannot read target: ${target}`);
  }
}
if (!files.length) usage('no HTML/JS files were found in the given targets.');

const hits = [];
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const sig of SIGNATURES) {
      if (!sig.re.test(line)) continue;
      const window = lines.slice(Math.max(0, index - 3), index + 4).join('\n');
      hits.push({ file, line: index + 1, name: sig.name, category: sig.category, gated: CONSENT_RE.test(window) });
    }
  });
}

const ungated = hits.filter((hit) => NON_ESSENTIAL.has(hit.category) && !hit.gated);
for (const hit of hits) {
  const flag = NON_ESSENTIAL.has(hit.category) ? (hit.gated ? 'consent-gated' : 'NOT consent-gated') : hit.category;
  console.log(`${hit.file}:${hit.line}  [${flag}] ${hit.name}`);
}
console.log('');
console.log(`Scanned ${files.length} file(s): ${hits.length} tracker hit(s), ${ungated.length} not consent-gated.`);
if (ungated.length) {
  console.log('Verify that non-essential tags load only after opt-in; heuristics can miss dynamic injection.');
  process.exit(1);
}
process.exit(0);
