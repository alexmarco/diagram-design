import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDirectory = join(root, 'skills', 'diagram-design');
const examplesDirectory = join(root, 'examples');
const NOT_GUIDES = ['README.md', 'element-templates.md', 'json-schema.md'];

const readText = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const guideNames = readdirSync(join(skillDirectory, 'references')).filter(
  (name) => name.endsWith('.md') && !NOT_GUIDES.includes(name),
);
const exampleNames = readdirSync(examplesDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

function typesTable() {
  const skill = readText(join(skillDirectory, 'SKILL.md'));
  const start = skill.search(/^\| Type \|/m);
  assert.notEqual(start, -1, 'SKILL.md has no types table');
  return skill.slice(start).split('\n\n')[0];
}

// The cells of the table row whose "Example" cell is exactly the given link.
function rowWithExample(markdown, exampleLink) {
  return markdown
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
    .find((cells) => cells[1] === exampleLink);
}

test('every guide in the references folder is linked from the SKILL.md types table', () => {
  const table = typesTable();

  for (const name of guideNames) {
    assert.ok(table.includes(`](references/${name})`), `the types table does not link ${name}`);
  }
});

test('every guide linked from the types table exists', () => {
  for (const [, target] of typesTable().matchAll(/\]\((references\/[^)]+)\)/g)) {
    assert.ok(existsSync(join(skillDirectory, target)), `the types table links to missing ${target}`);
  }
});

test('every example folder is listed in the examples index', () => {
  const index = readText(join(examplesDirectory, 'README.md'));

  for (const name of exampleNames) {
    assert.ok(index.includes(`[${name}](${name}/)`), `the examples index does not list ${name}`);
  }
});

test('every example folder is in the README gallery with its image, type and style', () => {
  const readme = readText(join(root, 'README.md'));
  const index = readText(join(examplesDirectory, 'README.md'));

  for (const name of exampleNames) {
    const row = rowWithExample(readme, `[${name}](examples/${name}/)`);
    assert.ok(row, `the README gallery does not list ${name}`);
    assert.ok(row[0].includes(`examples/${name}/${name}.png`), `${name}: the gallery row has no image`);
    const indexRow = rowWithExample(index, `[${name}](${name}/)`);
    assert.deepEqual(row.slice(2, 4), indexRow.slice(2, 4), `${name}: the gallery type or style differs from the index`);
    const pele = existsSync(join(examplesDirectory, name, `${name}.mmd`));
    for (const [cells, prefix] of [[row, 'examples/'], [indexRow, '']]) {
      const base = `${prefix}${name}/${name}`;
      assert.equal(cells[4], pele ? `[Pele](${base}.mmd)` : `[Excalidraw](${base}.excalidraw)`);
      assert.equal(cells[5], `[SVG](${base}.svg)`);
    }
  }
});

test('both galleries recommend the Pele PKCE example and keep the Excalidraw scene as a guide reference', () => {
  for (const [directory, prefix] of [[root, 'examples/'], [examplesDirectory, '']]) {
    const markdown = readText(join(directory, 'README.md'));
    const start = markdown.indexOf('Recommended examples');
    const split = markdown.indexOf('Excalidraw guide references', start);
    assert.ok(start >= 0 && split > start, 'The gallery must distinguish the two sections');
    const recommended = markdown.slice(start, split);
    const references = markdown.slice(split);
    const pele = `[pkce-sequence](${prefix}pkce-sequence/)`;
    const excalidraw = `[oauth-pkce](${prefix}oauth-pkce/)`;
    assert.ok(rowWithExample(recommended, pele));
    assert.ok(rowWithExample(references, excalidraw));
    assert.equal(rowWithExample(recommended, excalidraw), undefined);
    assert.equal(rowWithExample(references, pele), undefined);
  }
});

test('the two PKCE example pages link to each other', () => {
  for (const [name, other] of [['oauth-pkce', 'pkce-sequence'], ['pkce-sequence', 'oauth-pkce']]) {
    const markdown = readText(join(examplesDirectory, name, 'README.md'));
    assert.ok(markdown.includes(`](../${other}/)`), `${name} must link to ${other}`);
  }
});

test('both galleries and the PKCE example pages link to existing local files', () => {
  const pages = [root, examplesDirectory, join(examplesDirectory, 'oauth-pkce'), join(examplesDirectory, 'pkce-sequence')];
  for (const directory of pages) {
    const markdown = readText(join(directory, 'README.md'));
    for (const [, target] of markdown.matchAll(/\]\((?!https?:|#)([^)#]+)\)/g)) {
      assert.ok(existsSync(join(directory, target)), `Broken link to ${target}`);
    }
  }
});

test('no guide makes opening its example mandatory', () => {
  for (const name of guideNames) {
    const guide = readText(join(skillDirectory, 'references', name));
    assert.doesNotMatch(guide, /open its PNG before drawing/i, `${name} mandates opening the example`);
  }
});

test('SKILL.md says that restyling sets the canvas background', () => {
  assert.match(readText(join(skillDirectory, 'SKILL.md')), /canvas background/i);
});

test('the README names the base style, the complete overrides and the partial override, with links', () => {
  const readme = readText(join(root, 'README.md'));

  for (const name of ['concept-rag', 'web-app-architecture']) {
    assert.match(readme, new RegExp(`complete override[^\\n]*\\(examples/${name}/DESIGN\\.md\\)`, 'i'), name);
  }
  assert.match(readme, /partial override[^\n]*\(examples\/ci-cd-pipeline\/DESIGN\.md\)/i);
  assert.match(readme, /base style[^\n]*\(examples\/oauth-pkce\/\)/i);
});

test('SKILL.md makes the example optional, mentions --design in the steps and describes the merge', () => {
  const skill = readText(join(skillDirectory, 'SKILL.md'));
  const workflow = skill.slice(skill.search(/^## Excalidraw$/m), skill.search(/^## Diagram types$/m));

  assert.doesNotMatch(workflow, /Done when you have read the whole guide and opened its example/);
  assert.match(workflow, /example[^\n]*optional|optional[^\n]*example/i);
  assert.match(workflow, /--design/);
  assert.doesNotMatch(skill, /the first that exists/);
  assert.match(skill, /token by token/);
});

test('the skill folder carries no examples', () => {
  assert.equal(existsSync(join(skillDirectory, 'examples')), false);
});

test('guides link to the examples in the repository, not to a path inside the skill', () => {
  for (const name of guideNames) {
    const guide = readText(join(skillDirectory, 'references', name));
    assert.doesNotMatch(guide, /\]\(\.\.\/examples\//, `${name} links to skill/examples`);
  }
});
