import { readFileSync } from 'node:fs';

export function readExcalidraw(filePath) {
  const source = readFileSync(filePath, 'utf8');
  let document;
  try {
    document = JSON.parse(source);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`, { cause: error });
  }
  if (document?.type !== 'excalidraw' || !Array.isArray(document.elements)) {
    throw new Error(`Invalid Excalidraw file ${filePath}: expected type "excalidraw" and an elements array`);
  }
  if (document.elements.some((element) => !element || typeof element !== 'object' || Array.isArray(element))) {
    throw new Error(`Invalid Excalidraw file ${filePath}: every element must be an object`);
  }
  return document;
}
