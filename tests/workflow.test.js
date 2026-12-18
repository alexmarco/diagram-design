import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readRepoFile = (relativePath) => readFileSync(join(root, relativePath), 'utf8');

test('GitHub Actions tests pull requests and pushes to main and develop', () => {
  const workflow = readRepoFile('.github/workflows/ci.yml');

  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /push:/);
  assert.match(workflow, /branches:\s*\[main, develop\]/);
  assert.match(workflow, /node-version:\s*22\.18/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm test -- --test-concurrency=1/);
});
