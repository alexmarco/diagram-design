#!/usr/bin/env node

import { exitIfDependenciesMissing } from './check_dependencies.js';
import { validateDocument } from './validate_excalidraw.js';

exitIfDependenciesMissing();
const { loadSceneCommand, UsageError } = await import('./load_scene_command.js');

const USAGE = 'Usage: node validate.js <file.excalidraw> [--design <DESIGN.md>]';

function validate(args) {
  const { document, design } = loadSceneCommand(args);
  const problems = validateDocument(document, design);
  if (problems.length === 0) {
    console.log('No problems found.');
    return;
  }
  for (const { id, message } of problems) {
    console.log(`${id}: ${message}`);
  }
  process.exitCode = 1;
}

try {
  validate(process.argv.slice(2));
} catch (error) {
  if (error instanceof UsageError) {
    console.error(USAGE);
  } else {
    console.error(`Error: ${error.message}`);
  }
  process.exitCode = 1;
}
