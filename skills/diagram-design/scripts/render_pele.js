#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, parse } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { exitIfDependenciesMissing } from './check_dependencies.js';
import { findBrowser } from '../references/render/find-browser.js';
import { launchBrowser } from '../references/render/devtools.js';

exitIfDependenciesMissing();
const { resolveDesign } = await import('./resolve_design.js');
const { build } = await import('esbuild');

async function main() {
  const { positionals, values } = parseArgs({
    options: { design: { type: 'string' }, width: { type: 'string', default: '760' } },
    allowPositionals: true,
  });
  const [input] = positionals;
  if (positionals.length !== 1 || !/\.mmd$/i.test(input)) {
    throw new Error('Usage: node render_pele.js diagram.mmd [--design DESIGN.md] [--width 760]');
  }
  const maxWidth = Number(values.width);
  if (!Number.isSafeInteger(maxWidth) || maxWidth <= 0) throw new Error('--width must be a positive integer');
  const source = await readFile(input, 'utf8');
  const design = resolveDesign({
    explicitPath: values.design, projectDir: dirname(input), defaultProfile: 'technical-minimal',
  });
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL('../references/render/pele-page.js', import.meta.url))],
    bundle: true, globalName: 'PeleExport', platform: 'browser', write: false,
  });
  const options = { source, maxWidth, colors: design.colors, diagrams: design.diagrams };
  const browser = await launchBrowser(findBrowser());
  let result;
  try {
    result = await browser.evaluate(`${bundle.outputFiles[0].text}\nPeleExport.renderDiagram(${JSON.stringify(options)})`);
  } finally {
    await browser.close();
  }
  const base = input.slice(0, -parse(input).ext.length);
  await writeFile(`${base}.svg`, result.svg);
  await writeFile(`${base}.png`, Buffer.from(result.png, 'base64'));
  console.log(`${base}.svg\n${base}.png`);
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
