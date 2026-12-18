#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { dirname, parse } from 'node:path';
import { parseArgs } from 'node:util';
import { exitIfDependenciesMissing } from './check_dependencies.js';

exitIfDependenciesMissing();
const { resolvePeleTheme } = await import('./resolve_pele_theme.js');
const { exportFiles } = await import('../references/render/export-files.js');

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
  const theme = resolvePeleTheme({ explicitPath: values.design, projectDir: dirname(input) });
  const base = input.slice(0, -parse(input).ext.length);
  const page = new URL('../references/render/pele-page.js', import.meta.url);
  const { svgPath, pngPath } = await exportFiles(page, [{ source, maxWidth, theme }], base);
  console.log(`${svgPath}\n${pngPath}`);
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
