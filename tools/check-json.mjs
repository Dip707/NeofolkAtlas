#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function trackedFiles() {
  return execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
}

const files = trackedFiles().filter((file) => file.endsWith('.json'));
const failures = [];

for (const file of files) {
  try {
    JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    failures.push({ file, message: error.message });
  }
}

if (failures.length) {
  console.error(`JSON parse check failed for ${failures.length} file(s).`);
  for (const failure of failures) {
    console.error(`${failure.file}: ${failure.message}`);
  }
  process.exit(1);
}

console.log(`JSON parse ok (${files.length} file(s)).`);
