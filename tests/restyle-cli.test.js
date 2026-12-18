import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { designProfiles } from './fixtures/design-profiles.js';
const CLI_PATH = fileURLToPath(new URL('../skills/diagram-design/scripts/restyle.js', import.meta.url));
const FIXTURE_PATH = fileURLToPath(new URL('./fixtures/sequence/login.excalidraw', import.meta.url));

function workspace() {
  return mkdtempSync(join(tmpdir(), 'restyle-cli-'));
}

function writeFile(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  return path;
}

function runCli(args, cwd) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], { cwd, encoding: 'utf8' });
}

function generatedFile(dir) {
  const path = join(dir, 'login.excalidraw');
  writeFile(path, readFileSync(FIXTURE_PATH, 'utf8'));
  return path;
}

function participantFill(path, id) {
  return JSON.parse(readFileSync(path, 'utf8')).elements.find((element) => element.id === id).backgroundColor;
}

test('restyles the file in place with the DESIGN.md of the working directory', () => {
  const dir = workspace();
  const filePath = generatedFile(dir);
  writeFile(join(dir, 'DESIGN.md'), '---\ncomponents:\n  participant:\n    backgroundColor: "#111111"\n---\n');

  const result = runCli([filePath], dir);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(participantFill(filePath, 'participant-api'), '#111111');
});

test('uses the DESIGN.md beside the file, whatever the working directory', () => {
  const fileDir = workspace();
  const otherDir = workspace();
  const filePath = generatedFile(fileDir);
  writeFile(join(fileDir, 'DESIGN.md'), '---\ncomponents:\n  participant:\n    backgroundColor: "#111111"\n---\n');

  const result = runCli([filePath], otherDir);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(participantFill(filePath, 'participant-api'), '#111111');
});

test('an explicit --design path wins over the project DESIGN.md', () => {
  const dir = workspace();
  const filePath = generatedFile(dir);
  writeFile(join(dir, 'DESIGN.md'), '---\ncomponents:\n  participant:\n    backgroundColor: "#111111"\n---\n');
  const designPath = writeFile(join(dir, 'custom.md'), '---\ncomponents:\n  participant:\n    backgroundColor: "#222222"\n---\n');

  runCli([filePath, '--design', designPath], dir);

  assert.equal(participantFill(filePath, 'participant-api'), '#222222');
});

for (const profile of designProfiles) {
  test(`${profile} keeps async calls and state transitions solid and returns dashed`, () => {
    const dir = workspace();
    const designPath = fileURLToPath(new URL(`../skills/diagram-design/styles/${profile}/DESIGN.md`, import.meta.url));
    const examples = [
      { name: 'card-payment', strokes: { 'message-async': 'solid', 'message-return': 'dashed' } },
      { name: 'order-lifecycle', strokes: { 'message-async': 'solid' } },
    ];

    for (const { name, strokes } of examples) {
      const source = new URL(`../docs/excalidraw-references/${name}/${name}.excalidraw`, import.meta.url);
      const path = writeFile(join(dir, `${name}.excalidraw`), readFileSync(source, 'utf8'));
      const result = runCli([path, '--design', designPath], dir);
      assert.equal(result.status, 0, result.stderr);

      const { elements } = JSON.parse(readFileSync(path, 'utf8'));
      for (const [role, expected] of Object.entries(strokes)) {
        const arrows = elements.filter((element) => element.type === 'arrow' && element.customData?.role === role);
        assert.ok(arrows.length > 0, `${name} has no ${role} arrows`);
        for (const arrow of arrows) {
          assert.equal(arrow.strokeStyle, expected, `${name} ${arrow.id} (${role})`);
        }
      }
    }
  });
}

test('running restyle twice gives the same file', () => {
  const dir = workspace();
  const filePath = generatedFile(dir);
  writeFile(join(dir, 'DESIGN.md'), '---\ncomponents:\n  participant:\n    backgroundColor: "#111111"\n---\n');

  runCli([filePath], dir);
  const once = readFileSync(filePath, 'utf8');
  runCli([filePath], dir);

  assert.equal(readFileSync(filePath, 'utf8'), once);
});

test('reports how many elements were restyled and which ones were left without a role', () => {
  const dir = workspace();
  const filePath = generatedFile(dir);
  const document = JSON.parse(readFileSync(filePath, 'utf8'));
  document.elements.push({ id: 'hand-note', type: 'rectangle', x: 0, y: 0, width: 10, height: 10 });
  writeFile(filePath, JSON.stringify(document, null, 2));

  const result = runCli([filePath], dir);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Restyled \d+ elements/);
  assert.match(result.stdout, /Left unchanged.*hand-note/);
});

test('a missing file exits with an error and writes nothing', () => {
  const dir = workspace();

  const result = runCli([join(dir, 'missing.excalidraw')], dir);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Error: .*missing\.excalidraw/);
});

test('rejects another JSON format before modifying it', () => {
  const dir = workspace();
  const source = '{"type":"other","elements":[]}';
  const path = writeFile(join(dir, 'other.json'), source);
  const result = runCli([path], dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Invalid Excalidraw file/);
  assert.equal(readFileSync(path, 'utf8'), source);
});

test('running without a file exits with a usage message', () => {
  const result = runCli([], workspace());

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Usage: node restyle\.js <file\.excalidraw>/);
});
