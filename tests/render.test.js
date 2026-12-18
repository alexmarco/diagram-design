import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../skills/diagram-design/references/render/find-browser.js';
import { renderExcalidrawFile } from '../skills/diagram-design/references/render/render-file.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const sampleDiagram = join(testDirectory, 'fixtures', 'sample.excalidraw');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const browserAvailable = (() => {
  try {
    findBrowser();
    return true;
  } catch {
    return false;
  }
})();
const requiresBrowser = { skip: browserAvailable ? false : 'no Chrome or Chromium installed' };
const peleCli = join(testDirectory, '../skills/diagram-design/scripts/render_pele.js');

const pngWidth = (png) => png.readUInt32BE(16);

// RGB of the first pixel (8-bit RGBA). Whatever the row filter, the first pixel of the first row has no
// neighbours, so its raw bytes are the pixel itself.
function topLeftPixel(png) {
  const chunks = [];
  for (let offset = 8; offset < png.length; ) {
    const length = png.readUInt32BE(offset);
    if (png.toString('ascii', offset + 4, offset + 8) === 'IDAT') {
      chunks.push(png.subarray(offset + 8, offset + 8 + length));
    }
    offset += 12 + length;
  }
  const [, red, green, blue] = inflateSync(Buffer.concat(chunks));
  return [red, green, blue];
}

let outputDirectory;

before(async () => {
  outputDirectory = await mkdtemp(join(tmpdir(), 'excalidraw-render-test-'));
});

after(async () => {
  await rm(outputDirectory, { recursive: true, force: true });
});

test('Pele exports an independent themed SVG and PNG without touching Mermaid source', requiresBrowser, async () => {
  const source = 'flowchart LR\n A[Entrada] --> B[Salida]\n click A "https://example.org"';
  const input = join(outputDirectory, 'view.mmd');
  const design = join(outputDirectory, 'custom.md');
  await writeFile(input, source);
  await writeFile(design, '---\ncolors:\n  accent: "#345678"\n---\n## Diagrams\n```yaml\nprofile: blueprint\n```\n');
  const result = spawnSync(process.execPath, [peleCli, input, '--design', design, '--width', '200'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const svg = await readFile(join(outputDirectory, 'view.svg'), 'utf8');
  assert.match(svg, /pele-flowchart/);
  assert.match(svg, /Entrada/);
  assert.match(svg, /--pele-accent:\s*#345678/);
  const series = [...svg.matchAll(/--pele-series-\d:\s*(#[\da-f]{6})/gi)].map((match) => match[1].toLowerCase());
  assert.equal(new Set(series).size, 8);
  assert.doesNotMatch(svg, /example\.org/);
  const png = await readFile(join(outputDirectory, 'view.png'));
  assert.deepEqual(topLeftPixel(png), [9, 36, 66]);
  assert.ok(pngWidth(png) <= 200);
  assert.equal(await readFile(input, 'utf8'), source);
});

test('Pele reports invalid Mermaid before exporting', requiresBrowser, async () => {
  const input = join(outputDirectory, 'invalid.mmd');
  await writeFile(input, 'flowchart TD\n  A --> B[unclosed');
  const result = spawnSync(process.execPath, [peleCli, input], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /syntax/i);
  await assert.rejects(readFile(join(outputDirectory, 'invalid.svg')), { code: 'ENOENT' });
});

test('Pele caps both exports when a state diagram cannot reflow to the requested width', requiresBrowser, async () => {
  const source = await readFile(new URL('../examples/order-states/order-states.mmd', import.meta.url), 'utf8');
  const input = join(outputDirectory, 'states.mmd');
  await writeFile(input, source);
  const result = spawnSync(process.execPath, [peleCli, input, '--width', '200'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(await readFile(join(outputDirectory, 'states.svg'), 'utf8'), /^<svg\b[^>]*\bwidth="200"/);
  assert.equal(pngWidth(await readFile(join(outputDirectory, 'states.png'))), 200);
});

test('Excalidraw exports both formats with its canvas background, scale and width options', requiresBrowser, async () => {
  const diagram = JSON.parse(await readFile(sampleDiagram, 'utf8'));
  diagram.appState.viewBackgroundColor = '#0b1020';
  const darkDiagramPath = join(outputDirectory, 'dark-source.excalidraw');
  await writeFile(darkDiagramPath, JSON.stringify(diagram));

  const outputPath = join(outputDirectory, 'as-svg', 'sample.svg');
  const base = await renderExcalidrawFile(darkDiagramPath, { outputPath, scale: 1, maxWidth: 1920 });
  assert.equal(base.svgPath, outputPath);
  assert.equal(base.pngPath, join(outputDirectory, 'as-svg', 'sample.png'));
  const png = await readFile(base.pngPath);
  const svg = await readFile(base.svgPath, 'utf8');
  assert.deepEqual(png.subarray(0, 8), PNG_SIGNATURE);
  assert.match(svg, /^<svg[\s>]/);
  assert.match(svg, /fill="#0b1020"/);
  assert.deepEqual(topLeftPixel(png), [0x0b, 0x10, 0x20]);

  const scaledPath = join(outputDirectory, 'scale-2.png');
  const scaled = await renderExcalidrawFile(darkDiagramPath, { outputPath: scaledPath, scale: 2, maxWidth: 1920 });
  assert.equal(scaled.pngPath, scaledPath);
  assert.equal(scaled.svgPath, join(outputDirectory, 'scale-2.svg'));
  const baseWidth = pngWidth(png);
  const scaledWidth = pngWidth(await readFile(scaled.pngPath));
  assert.ok(Math.abs(scaledWidth - 2 * baseWidth) <= 1, 'Expected the PNG width to double');

  const cappedPath = join(outputDirectory, 'capped.png');
  const capped = await renderExcalidrawFile(darkDiagramPath, { outputPath: cappedPath, scale: 1, maxWidth: 200 });
  assert.match(await readFile(capped.svgPath, 'utf8'), /^<svg\b[^>]*\swidth="200"/);
  const cappedWidth = pngWidth(await readFile(capped.pngPath));
  assert.ok(Math.abs(cappedWidth - 200) <= 1, 'Expected a PNG width of about 200 px');
  assert.ok(cappedWidth < baseWidth);
});
