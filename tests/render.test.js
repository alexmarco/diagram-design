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

test('renders a diagram to a PNG and an SVG at the requested output path', requiresBrowser, async () => {
  const outputPath = join(outputDirectory, 'sample.png');

  const { pngPath, svgPath } = await renderExcalidrawFile(sampleDiagram, { outputPath, scale: 1, maxWidth: 1920 });

  assert.equal(pngPath, outputPath);
  assert.equal(svgPath, join(outputDirectory, 'sample.svg'));
  assert.deepEqual(await readFile(pngPath).then((png) => png.subarray(0, 8)), PNG_SIGNATURE);
  assert.match(await readFile(svgPath, 'utf8'), /^<svg[\s>]/);
});

test('the canvas background of the document shows in both the PNG and the SVG', requiresBrowser, async () => {
  const diagram = JSON.parse(await readFile(sampleDiagram, 'utf8'));
  diagram.appState.viewBackgroundColor = '#0b1020';
  const darkDiagramPath = join(outputDirectory, 'dark-source.excalidraw');
  await writeFile(darkDiagramPath, JSON.stringify(diagram));

  const { pngPath, svgPath } = await renderExcalidrawFile(darkDiagramPath, {
    outputPath: join(outputDirectory, 'dark.png'),
    scale: 1,
    maxWidth: 1920,
  });

  assert.match(await readFile(svgPath, 'utf8'), /fill="#0b1020"/);
  assert.deepEqual(topLeftPixel(await readFile(pngPath)), [0x0b, 0x10, 0x20]);
});

test('an output path ending in .svg gets a PNG and an SVG side by side, and the SVG is not overwritten', requiresBrowser, async () => {
  const outputPath = join(outputDirectory, 'as-svg', 'sample.svg');

  const { pngPath, svgPath } = await renderExcalidrawFile(sampleDiagram, { outputPath, scale: 1, maxWidth: 1920 });

  assert.equal(pngPath, join(outputDirectory, 'as-svg', 'sample.png'));
  assert.equal(svgPath, outputPath);
  assert.deepEqual(await readFile(pngPath).then((png) => png.subarray(0, 8)), PNG_SIGNATURE);
  assert.match(await readFile(svgPath, 'utf8'), /^<svg[\s>]/);
});

test('an output folder that does not exist yet is created', requiresBrowser, async () => {
  const outputPath = join(outputDirectory, 'created', 'nested', 'sample.png');

  const { pngPath } = await renderExcalidrawFile(sampleDiagram, { outputPath, scale: 1, maxWidth: 1920 });

  assert.deepEqual(await readFile(pngPath).then((png) => png.subarray(0, 8)), PNG_SIGNATURE);
});

test('the scale option multiplies the PNG width', requiresBrowser, async () => {
  const onePath = join(outputDirectory, 'scale-1.png');
  const twoPath = join(outputDirectory, 'scale-2.png');

  await renderExcalidrawFile(sampleDiagram, { outputPath: onePath, scale: 1, maxWidth: 1920 });
  await renderExcalidrawFile(sampleDiagram, { outputPath: twoPath, scale: 2, maxWidth: 1920 });

  const widthAtOne = pngWidth(await readFile(onePath));
  const widthAtTwo = pngWidth(await readFile(twoPath));
  assert.ok(Math.abs(widthAtTwo - 2 * widthAtOne) <= 1, `expected ~${2 * widthAtOne}, got ${widthAtTwo}`);
});

test('the Excalidraw width option caps both exports in CSS pixels', requiresBrowser, async () => {
  const uncappedPath = join(outputDirectory, 'uncapped.png');
  const cappedPath = join(outputDirectory, 'capped.png');

  await renderExcalidrawFile(sampleDiagram, { outputPath: uncappedPath, scale: 1, maxWidth: 1920 });
  const { svgPath } = await renderExcalidrawFile(sampleDiagram, { outputPath: cappedPath, scale: 1, maxWidth: 200 });
  assert.match(await readFile(svgPath, 'utf8'), /^<svg\b[^>]*\bwidth="200"/);

  const cappedWidth = pngWidth(await readFile(cappedPath));
  assert.ok(Math.abs(cappedWidth - 200) <= 1, `expected ~200, got ${cappedWidth}`);
  assert.ok(cappedWidth < pngWidth(await readFile(uncappedPath)));
});
