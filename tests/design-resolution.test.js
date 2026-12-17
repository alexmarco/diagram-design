import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveDesign } from '../skills/diagram-design/scripts/resolve_design.js';
import { resolvePeleTheme } from '../skills/diagram-design/scripts/resolve_pele_theme.js';
import { designProfiles } from './fixtures/design-profiles.js';

const BASE_PATH = fileURLToPath(new URL('../skills/diagram-design/DESIGN.md', import.meta.url));
const baseMarkdown = readFileSync(BASE_PATH, 'utf8');
const baseDesign = resolveDesign({ basePath: BASE_PATH });

function writeFile(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  return path;
}

function tempDirectory() {
  return mkdtempSync(join(tmpdir(), 'design-'));
}

function colorsOnlyDesign(colors) {
  return ['---', 'colors:', ...Object.entries(colors).map(([name, value]) => `  ${name}: "${value}"`), '---', ''].join('\n');
}

test('a reference to a token that does not exist fails', () => {
  const basePath = writeFile(join(tempDirectory(), 'DESIGN.md'), baseMarkdown.replace('"{colors.navy}"', '"{colors.nvy}"'));

  assert.throws(() => resolveDesign({ basePath }), /colors\.nvy/);
});

test('a circular reference fails instead of recursing forever', () => {
  const basePath = writeFile(
    join(tempDirectory(), 'DESIGN.md'),
    baseMarkdown.replace('  white: "#ffffff"', '  white: "{colors.white}"'),
  );

  assert.throws(() => resolveDesign({ basePath }), /circular/i);
});

test('a design without a required role fails', () => {
  const basePath = writeFile(join(tempDirectory(), 'DESIGN.md'), baseMarkdown.replace(/^ {2}frame:$/m, '  frame-old:'));

  assert.throws(() => resolveDesign({ basePath }), /frame/);
});

test('an explicit design path wins over the project file', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#111111' }));
  const explicitPath = writeFile(join(tempDirectory(), 'custom.md'), colorsOnlyDesign({ 'blue-600': '#000000' }));

  const design = resolveDesign({ explicitPath, projectDir });

  assert.equal(design.components.primary.backgroundColor, '#000000');
});

test('the project file wins over the base design', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#111111' }));

  const design = resolveDesign({ projectDir });

  assert.equal(design.components.primary.backgroundColor, '#111111');
});

test('a project file in docs/ is used when the project root has none', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'docs', 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#222222' }));

  const design = resolveDesign({ projectDir });

  assert.equal(design.components.primary.backgroundColor, '#222222');
});

test('the project file at the root wins over the one in docs/', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#111111' }));
  writeFile(join(projectDir, 'docs', 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#222222' }));

  const design = resolveDesign({ projectDir });

  assert.equal(design.components.primary.backgroundColor, '#111111');
});

test('a project file that defines only colors inherits roles and diagram tokens from the base', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#111111' }));

  const design = resolveDesign({ projectDir });

  assert.equal(design.components.start.backgroundColor, baseDesign.components.start.backgroundColor);
  assert.deepEqual(design.components.frame, baseDesign.components.frame);
  assert.deepEqual(design.diagrams, baseDesign.diagrams);
});

test('a project file without a Diagrams block resolves', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), colorsOnlyDesign({ 'blue-600': '#111111' }));

  assert.doesNotThrow(() => resolveDesign({ projectDir }));
});

test('a project Diagrams block overrides only the tokens it defines', () => {
  const projectDir = tempDirectory();
  writeFile(
    join(projectDir, 'DESIGN.md'),
    ['# Project', '', '## Diagrams', '', '```yaml', 'roughness: 1', '```', ''].join('\n'),
  );

  const design = resolveDesign({ projectDir });

  assert.equal(design.diagrams.roughness, 1);
  assert.equal(design.diagrams.strokeWidth, baseDesign.diagrams.strokeWidth);
});

test('an explicit design path that does not exist fails', () => {
  const explicitPath = join(tempDirectory(), 'missing.md');

  assert.throws(() => resolveDesign({ explicitPath }), /missing\.md/);
});

function projectProfile(profile, extra = '') {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), [
    extra, '## Diagrams', '', '```yaml', `profile: ${profile}`, '```', '',
  ].join('\n').trimStart());
  return resolveDesign({ projectDir });
}

test('named profiles resolve like their explicit design files', () => {
  for (const profile of designProfiles) {
    const explicitPath = join(dirname(BASE_PATH), 'styles', profile, 'DESIGN.md');
    const design = projectProfile(profile);
    const direct = resolveDesign({ explicitPath });
    assert.deepEqual(design.components, direct.components);
    assert.equal(design.diagrams.viewBackgroundColor, direct.diagrams.viewBackgroundColor);
    assert.equal(design.diagrams.fontFamily, direct.diagrams.fontFamily);
  }
});

test('all profiles distinguish eight Pele chart categories', () => {
  for (const profile of designProfiles) {
    const explicitPath = join(dirname(BASE_PATH), 'styles', profile, 'DESIGN.md');
    const { palette } = resolvePeleTheme({ explicitPath });
    const colors = Array.from({ length: 8 }, (_, i) => palette[`series-${i + 1}`]);
    for (const color of colors) assert.match(color, /^#[0-9a-f]{6}$/i);
    assert.equal(new Set(colors.map((color) => color.toLowerCase())).size, 8, profile);
  }
});

test('semantic overrides reach the profile and native roles', () => {
  const design = projectProfile('technical-minimal', [
    '---', 'colors:', '  accent: "#345678"', '  background: "#fbfbfb"', '  danger: "#aa0000"', '---',
  ].join('\n'));
  assert.equal(design.components.primary.backgroundColor, '#345678');
  assert.equal(design.components.error.textColor, '#aa0000');
  assert.equal(design.diagrams.viewBackgroundColor, '#fbfbfb');
  assert.equal(design.components['label-background'].backgroundColor, '#fbfbfb');
  assert.equal(design.diagrams.strokeWidth, 1.8);
});

test('profile selection is restricted to bundled designs', () => {
  assert.throws(() => projectProfile('../other'), /unknown.*profile/i);
});

test('named fonts resolve to Excalidraw font IDs', () => {
  const projectDir = tempDirectory();
  writeFile(join(projectDir, 'DESIGN.md'), '## Diagrams\n```yaml\nfontFamily: sans-serif\n```\n');
  assert.equal(resolveDesign({ projectDir }).diagrams.fontFamily, 2);
});
