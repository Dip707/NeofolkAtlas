#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';

function trackedFiles() {
  return execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
}

const files = trackedFiles().filter((file) => file.endsWith('.js'));
const failures = [];

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8'
  });

  if (result.status !== 0) {
    failures.push({ file, output: result.stderr || result.stdout });
  }
}

if (failures.length) {
  console.error(`JavaScript syntax check failed for ${failures.length} file(s).`);
  for (const failure of failures) {
    console.error(`\n${failure.file}\n${failure.output.trim()}`);
  }
  process.exit(1);
}

console.log(`JavaScript syntax ok (${files.length} file(s)).`);
