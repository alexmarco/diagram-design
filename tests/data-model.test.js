import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REQUIRED_ROLES, resolveDesign } from '../skills/diagram-design/scripts/resolve_design.js';
import { restyleDocument } from '../skills/diagram-design/scripts/restyle_excalidraw.js';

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
