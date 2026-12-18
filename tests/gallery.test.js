import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'pele';
import { readExcalidraw } from '../skills/diagram-design/scripts/read_excalidraw.js';
import { resolveDesign } from '../skills/diagram-design/scripts/resolve_design.js';
import { resolvePeleTheme } from '../skills/diagram-design/scripts/resolve_pele_theme.js';
import { restyleDocument } from '../skills/diagram-design/scripts/restyle_excalidraw.js';
import { validateDocument } from '../skills/diagram-design/scripts/validate_excalidraw.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const examples = join(root, 'examples');
const references = join(root, 'docs', 'excalidraw-references');
const gallery = readFileSync(join(examples, 'README.md'), 'utf8');
const folders = readdirSync(examples, { withFileTypes: true })
  .filter((entry) => entry.isDirectory());

test('the gallery links one editable source per diagram and both exports fit within 760 px', () => {
  const rows = gallery.split(/\r?\n/)
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
  assert.ok(folders.length > 0, 'The gallery is empty');

  for (const { name } of folders) {
    const projectDir = join(examples, name);
    const sourcePath = join(projectDir, name);
    const linkPath = `${name}/${name}`;
    const row = rows.find((cells) => cells[1] === `[${name}](${name}/)`);
    assert.ok(row, `Missing gallery row for ${name}`);

    const mermaidPath = `${sourcePath}.mmd`;
    const scenePath = `${sourcePath}.excalidraw`;
    const usesPele = existsSync(mermaidPath);
    assert.notEqual(usesPele, existsSync(scenePath), `${name} needs exactly one editable source`);
    assert.equal(row[4], usesPele ? `[Pele](${linkPath}.mmd)` : `[Excalidraw](${linkPath}.excalidraw)`);
    assert.ok(row[0].includes(`](${linkPath}.png)`), `Missing PNG preview for ${name}`);
    assert.equal(row[5], `[SVG](${linkPath}.svg)`);

    const png = readFileSync(`${sourcePath}.png`);
    const svg = readFileSync(`${sourcePath}.svg`, 'utf8');
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', `${name} PNG header`);
    const svgWidth = Number(svg.match(/^<svg\b[^>]*\swidth="([\d.]+)"/)?.[1]);
    for (const [format, width] of [['PNG', png.readUInt32BE(16)], ['SVG', svgWidth]]) {
      assert.ok(width > 0 && width <= 760, `${name} ${format} is ${width} px wide`);
    }

    if (usesPele) {
      resolvePeleTheme({ projectDir });
      parse(readFileSync(mermaidPath, 'utf8'));
      assert.match(svg, /^<svg\b[^>]*\sclass="pele[\s"]/, `${name} SVG is missing the Pele class`);
    } else {
      const scene = readExcalidraw(scenePath);
      const design = resolveDesign({ projectDir });
      assert.deepEqual(validateDocument(scene, design), [], `${name} has validation problems`);
      assert.deepEqual(restyleDocument(scene, design).document, scene, `${name} changes when restyled`);
    }
  }
});

test('the gallery and reference pages link to existing local files', () => {
  const pages = [
    root, examples, references, join(references, 'oauth-pkce'),
    ...folders.map(({ name }) => join(examples, name)).filter((path) => existsSync(join(path, 'README.md'))),
  ];
  for (const directory of pages) {
    const page = join(directory, 'README.md');
    const markdown = readFileSync(page, 'utf8');
    for (const [, target] of markdown.matchAll(/\]\((?!https?:|#)([^)#]+)\)/g)) {
      assert.ok(existsSync(join(directory, target)), `${relative(root, page)} links to missing ${target}`);
    }
  }
});
