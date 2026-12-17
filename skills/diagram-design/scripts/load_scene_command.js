import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { readExcalidraw } from './read_excalidraw.js';
import { resolveDesign } from './resolve_design.js';

export class UsageError extends Error {}

export function loadSceneCommand(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { design: { type: 'string' } },
  });
  if (positionals.length !== 1) throw new UsageError();
  const filePath = resolve(positionals[0]);
  const document = readExcalidraw(filePath);
  const design = resolveDesign({ explicitPath: values.design || undefined, projectDir: dirname(filePath) });
  return { filePath, document, design };
}
