#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const knownPath = 'tools/known-missing-local-refs.json';
const args = new Set(process.argv.slice(2));

function trackedFiles() {
  return execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
}

function cleanUrl(value) {
  const withoutHash = value.trim().split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  try {
    return decodeURIComponent(withoutQuery);
  } catch {
    return withoutQuery;
  }
}

function isExternal(value) {
  return (
    !value ||
    value.startsWith('#') ||
    value.startsWith('//') ||
    /^(?:[a-z][a-z0-9+.-]*:)/i.test(value)
  );
}

function resolveLocalRef(file, value) {
  const localPath = value.startsWith('/')
    ? value.replace(/^\/+/, '')
    : path.posix.join(path.posix.dirname(file), value);
  return path.posix.normalize(localPath);
}

function scanMissingRefs() {
  const tracked = trackedFiles();
  const trackedSet = new Set(tracked);
  const htmlFiles = tracked.filter((file) => file.endsWith('.html'));
  const missing = [];
  const attrRegex = /\b(href|src)\s*=\s*(["'])(.*?)\2/gi;

  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    let match;
    while ((match = attrRegex.exec(html))) {
      const [, attr, , rawValue] = match;
      if (isExternal(rawValue)) continue;

      const cleaned = cleanUrl(rawValue);
      if (isExternal(cleaned)) continue;

      const resolved = resolveLocalRef(file, cleaned);
      if (!trackedSet.has(resolved)) {
        missing.push({ file, attr: attr.toLowerCase(), value: rawValue, resolved });
      }
    }
  }

  return missing.sort((a, b) => {
    return `${a.file}:${a.attr}:${a.value}`.localeCompare(`${b.file}:${b.attr}:${b.value}`);
  });
}

function key(item) {
  return `${item.file} ${item.attr}=${item.value} -> ${item.resolved}`;
}

const current = scanMissingRefs();

if (args.has('--write-known')) {
  writeFileSync(knownPath, `${JSON.stringify(current, null, 2)}\n`);
  console.log(`Wrote ${knownPath} with ${current.length} known missing local reference(s).`);
  process.exit(0);
}

if (!existsSync(knownPath)) {
  console.error(`${knownPath} does not exist. Run: node tools/check-local-refs.mjs --write-known`);
  process.exit(1);
}

const known = JSON.parse(readFileSync(knownPath, 'utf8'));
const knownKeys = new Set(known.map(key));
const currentKeys = new Set(current.map(key));
const newMissing = current.filter((item) => !knownKeys.has(key(item)));
const resolved = known.filter((item) => !currentKeys.has(key(item)));

if (args.has('--strict') && current.length) {
  console.error(`Strict local reference check found ${current.length} missing local reference(s).`);
  for (const item of current) console.error(key(item));
  process.exit(1);
}

if (newMissing.length) {
  console.error(`New missing local reference(s): ${newMissing.length}`);
  for (const item of newMissing) console.error(key(item));
  process.exit(1);
}

if (resolved.length) {
  console.log(`Known missing local reference(s) resolved since snapshot: ${resolved.length}`);
  for (const item of resolved) console.log(key(item));
  console.log(`Refresh snapshot after reviewing the intentional repair: node tools/check-local-refs.mjs --write-known`);
  process.exit(1);
}

console.log(`Local reference snapshot ok (${current.length} known missing local reference(s)).`);
