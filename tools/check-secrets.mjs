#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function trackedFiles() {
  return execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
}

function isText(buffer) {
  if (buffer.length === 0) return true;
  if (buffer.includes(0)) return false;

  const sample = buffer.subarray(0, Math.min(buffer.length, 8192));
  const decoded = sample.toString('utf8');
  if (decoded.includes('\uFFFD')) return false;

  let controlCharacters = 0;
  for (const byte of sample) {
    if (byte < 7 || (byte > 14 && byte < 32)) {
      controlCharacters += 1;
    }
  }

  return controlCharacters / sample.length < 0.01;
}

const patterns = [
  {
    name: 'private key block',
    regex: /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/
  },
  {
    name: 'Supabase service role environment assignment',
    regex: /\b(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SERVICE_KEY|SERVICE_ROLE_KEY)\s*[:=]\s*['"]?[A-Za-z0-9._-]{24,}/i
  },
  {
    name: 'GitHub token',
    regex: /\b(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/
  },
  {
    name: 'Stripe live secret key',
    regex: /\bsk_live_[A-Za-z0-9]{16,}\b/
  },
  {
    name: 'OpenAI API key',
    regex: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/
  }
];

const findings = [];

for (const file of trackedFiles()) {
  const buffer = readFileSync(file);
  if (!isText(buffer)) continue;

  const text = buffer.toString('utf8');
  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      const before = text.slice(0, match.index);
      const line = before.split(/\r?\n/).length;
      findings.push({ file, line, name: pattern.name });
    }
  }
}

if (findings.length) {
  console.error(`Secret scan found ${findings.length} potential issue(s).`);
  for (const finding of findings) {
    console.error(`${finding.file}:${finding.line} ${finding.name}`);
  }
  process.exit(1);
}

console.log('Secret scan ok.');
