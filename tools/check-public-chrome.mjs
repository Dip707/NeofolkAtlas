#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const knownPath = 'tools/known-public-chrome.json';
const args = new Set(process.argv.slice(2));

const publicPages = [
  'index.html',
  'approach.html',
  'current-work.html',
  'education.html',
  'food-system.html',
  'masterplan.html',
  'mobility.html',
  'partnerships.html',
  'roadmap.html',
  'team.html',
  'transparency.html',
  'women-education.html',
  'culture.html',
  'contact.html',
  'faq.html',
  'journal.html'
];

function normalize(html) {
  return html
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
}

function hash(value) {
  return createHash('sha256').update(normalize(value)).digest('hex');
}

function extractBetween(html, startRegex, endText) {
  const startMatch = html.match(startRegex);
  if (!startMatch || startMatch.index === undefined) return null;
  const start = startMatch.index;
  const end = html.indexOf(endText, start);
  if (end === -1) return null;
  return html.slice(start, end + endText.length);
}

function snapshot() {
  const result = {};
  const missing = [];

  for (const page of publicPages) {
    const html = readFileSync(page, 'utf8');
    const nav = extractBetween(html, /<nav\s+class=["']main-nav["'][^>]*>/, '</nav>');
    const footer = extractBetween(html, /<footer\s+class=["']main-footer["'][^>]*>/, '</footer>');

    if (!nav) missing.push({ page, block: 'nav' });
    if (!footer) missing.push({ page, block: 'footer' });

    result[page] = {
      nav: nav ? hash(nav) : null,
      footer: footer ? hash(footer) : null
    };
  }

  return { result, missing };
}

const { result: current, missing } = snapshot();

if (missing.length) {
  console.error(`Public chrome extraction failed for ${missing.length} block(s).`);
  for (const { page, block } of missing) console.error(`${page}: missing ${block}`);
  process.exit(1);
}

if (args.has('--write-known')) {
  writeFileSync(knownPath, `${JSON.stringify(current, null, 2)}\n`);
  console.log(`Wrote ${knownPath} for ${Object.keys(current).length} public page(s).`);
  process.exit(0);
}

if (!existsSync(knownPath)) {
  console.error(`${knownPath} does not exist. Run: node tools/check-public-chrome.mjs --write-known`);
  process.exit(1);
}

const known = JSON.parse(readFileSync(knownPath, 'utf8'));
const changes = [];

for (const page of publicPages) {
  const before = known[page];
  const after = current[page];

  if (!before) {
    changes.push(`${page}: missing from known public chrome snapshot`);
    continue;
  }

  if (before.nav !== after.nav) changes.push(`${page}: nav changed`);
  if (before.footer !== after.footer) changes.push(`${page}: footer changed`);
}

if (changes.length) {
  console.error(`Public chrome snapshot changed in ${changes.length} place(s).`);
  for (const change of changes) console.error(change);
  console.error('If these shared navigation or footer edits are intentional, update every affected page and refresh the snapshot.');
  process.exit(1);
}

console.log(`Public chrome snapshot ok (${publicPages.length} page(s)).`);
