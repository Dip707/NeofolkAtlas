#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

const checks = [
  ['node', ['tools/check-js.mjs']],
  ['node', ['tools/check-json.mjs']],
  ['node', ['tools/check-secrets.mjs']],
  ['node', ['tools/check-local-refs.mjs']],
  ['node', ['tools/check-public-chrome.mjs']]
];

const failures = [];

for (const [command, args] of checks) {
  const label = [command, ...args].join(' ');
  console.log(`\n> ${label}`);
  const result = spawnSync(command, args, { stdio: 'inherit' });

  if (result.status !== 0) {
    failures.push(label);
  }
}

if (failures.length) {
  console.error(`\nQuality checks failed: ${failures.join(', ')}`);
  process.exit(1);
}

console.log('\nAll quality checks passed.');
