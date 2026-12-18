import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REQUIRED_ROLES, resolveDesign } from '../skills/diagram-design/scripts/resolve_design.js';
import { restyleDocument } from '../skills/diagram-design/scripts/restyle_excalidraw.js';

const skillDirectory = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'diagram-design');
const readText = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const design = resolveDesign();

test('the roles of data model diagrams are required and defined in the base design', () => {
  for (const role of ['table-row', 'key-badge', 'foreign-key-badge', 'relationship']) {
    assert.ok(REQUIRED_ROLES.includes(role), `${role} is not required`);
    assert.ok(design.components[role], `${role} is not defined`);
  }
});

test('table rows are white, key badges stand out from them and relationships are solid structural lines', () => {
  assert.equal(design.components['table-row'].backgroundColor, '#ffffff');
  assert.equal(design.components['table-row'].strokeColor, design.components.structure.strokeColor);
  assert.equal(design.components['key-badge'].textColor, '#ffffff');
  assert.notEqual(design.components['key-badge'].backgroundColor, design.components['table-row'].backgroundColor);
  assert.equal(design.components.relationship.strokeColor, design.components.structure.strokeColor);
  assert.equal(design.components.relationship.strokeStyle ?? 'solid', 'solid');
});

test('primary and foreign key badges stay separate and visually distinct after restyling', () => {
  const badge = (id, x, role) => ({ id, type: 'rectangle', x, y: 7, width: 36, height: 22, customData: { role } });
  const input = { elements: [badge('pk', 12, 'key-badge'), badge('fk', 54, 'foreign-key-badge')] };
  const { document, unstyledIds } = restyleDocument(input, design);
  const [primary, foreign] = document.elements;

  assert.deepEqual(unstyledIds, []);
  assert.notEqual(primary.backgroundColor, foreign.backgroundColor);
  assert.notEqual(primary.strokeColor, foreign.strokeColor);
  assert.ok(primary.x + primary.width < foreign.x);
  for (const [index, element] of document.elements.entries()) {
    for (const field of ['id', 'x', 'y', 'width', 'height', 'customData']) {
      assert.deepEqual(element[field], input.elements[index][field]);
    }
  }
});

test('the key guide preserves source composite keys and gives dual-role fields separate badges', () => {
  const guide = readText(join(skillDirectory, 'references', 'data-model.md'));
  assert.doesNotMatch(guide, /no composite keys|never both `PK` and `FK`/);
  assert.match(guide, /composite/i);
  assert.match(guide, /foreign-key-badge/);
  assert.match(guide, /separate.*badges/i);
});

test('SKILL.md lists the data model guide, which has its sections and checklists', () => {
  assert.match(readText(join(skillDirectory, 'SKILL.md')), /\]\(references\/data-model\.md\)/);

  const guide = readText(join(skillDirectory, 'references', 'data-model.md'));
  for (const heading of ['Workflow', 'Layout', 'Keys', 'Relationships', 'Communication checklist', 'Visual checklist']) {
    assert.match(guide, new RegExp(`^## ${heading}$`, 'm'), `missing the ${heading} section`);
  }
  assert.match(guide, /docs\/excalidraw-references\/online-shop-data-model/);
  assert.match(guide, /validate\.js/);
  assert.match(guide, /cardinalit/i);
});
