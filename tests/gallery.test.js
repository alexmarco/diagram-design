import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDirectory = join(root, 'skills', 'diagram-design');
const examplesDirectory = join(root, 'examples');
const referencesDirectory = join(root, 'docs', 'excalidraw-references');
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

test('the root README links to the single gallery', () => {
  const readme = readText(join(root, 'README.md'));
  assert.match(readme, /\]\(examples\/README\.md\)/);
  assert.ok(exampleNames.every((name) => !rowWithExample(readme, `[${name}](examples/${name}/)`)));
});

test('every public example links its source and has PNG and SVG exports at most 760 px wide', () => {
  const index = readText(join(examplesDirectory, 'README.md'));
  for (const name of exampleNames) {
    const row = rowWithExample(index, `[${name}](${name}/)`);
    const relative = `${name}/${name}`;
    const base = join(examplesDirectory, relative);
    assert.ok(row, `Missing gallery row for ${name}`);
    assert.ok(row[0].includes(`${relative}.png`));
    const pele = existsSync(`${base}.mmd`);
    assert.equal(row[4], pele ? `[Pele](${relative}.mmd)` : `[Excalidraw](${relative}.excalidraw)`);
    assert.equal(row[5], `[SVG](${relative}.svg)`);
    const png = readFileSync(`${base}.png`);
    const svg = readText(`${base}.svg`);
    const svgWidth = Number(svg.match(/^<svg\b[^>]*\swidth="([\d.]+)"/)?.[1]);
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', `${name} PNG header`);
    for (const [format, width] of [['PNG', png.readUInt32BE(16)], ['SVG', svgWidth]]) {
      assert.ok(width > 0 && width <= 760, `${name} ${format} is ${width} px wide`);
    }
  }
});

test('the moved scenes remain guide references, and the card payment example uses Pele', () => {
  for (const name of ['oauth-pkce', 'order-lifecycle', 'online-shop-data-model', 'online-shop-reduced', 'ci-cd-pipeline', 'card-payment']) {
    assert.ok(existsSync(join(referencesDirectory, name, `${name}.excalidraw`)), `Missing reference scene ${name}`);
    assert.ok(!existsSync(join(examplesDirectory, name, `${name}.excalidraw`)), `Unexpected Excalidraw scene in the gallery: ${name}`);
  }
  assert.ok(existsSync(join(examplesDirectory, 'card-payment', 'card-payment.mmd')));
});

test('the PKCE example and the Excalidraw reference link to each other', () => {
  const pele = readText(join(examplesDirectory, 'pkce-sequence', 'README.md'));
  const scene = readText(join(referencesDirectory, 'oauth-pkce', 'README.md'));
  assert.ok(pele.includes('](../../docs/excalidraw-references/oauth-pkce/)'));
  assert.ok(scene.includes('](../../../examples/pkce-sequence/)'));
});

test('the gallery and reference pages link to existing local files', () => {
  const pages = [
    root, examplesDirectory, referencesDirectory,
    join(referencesDirectory, 'oauth-pkce'),
    join(examplesDirectory, 'pkce-sequence'),
    join(examplesDirectory, 'card-payment'),
  ];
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
  assert.match(readme, /partial override[^\n]*\(docs\/excalidraw-references\/ci-cd-pipeline\/DESIGN\.md\)/i);
  assert.match(readme, /base style[^\n]*\(docs\/excalidraw-references\/oauth-pkce\/\)/i);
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
