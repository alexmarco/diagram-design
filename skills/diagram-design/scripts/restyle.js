#!/usr/bin/env node

import { writeFileSync } from 'node:fs';
import { exitIfDependenciesMissing } from './check_dependencies.js';
import { restyleDocument } from './restyle_excalidraw.js';

exitIfDependenciesMissing();
const { loadSceneCommand, UsageError } = await import('./load_scene_command.js');

const USAGE = 'Usage: node restyle.js <file.excalidraw> [--design <DESIGN.md>]';

function restyle(args) {
  const { filePath, document: source, design } = loadSceneCommand(args);
  const { document, unstyledIds } = restyleDocument(source, design);
  writeFileSync(filePath, `${JSON.stringify(document, null, 2)}\n`);

  console.log(`Restyled ${document.elements.length - unstyledIds.length} elements.`);
  if (unstyledIds.length > 0) {
    console.log(`Left unchanged because they have no known role: ${unstyledIds.join(', ')}`);
  }
}

try {
  restyle(process.argv.slice(2));
} catch (error) {
  if (error instanceof UsageError) {
    console.error(USAGE);
  } else {
    console.error(`Error: ${error.message}`);
  }
  process.exitCode = 1;
}
