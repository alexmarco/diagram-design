import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parse } from 'yaml';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/;
const DIAGRAMS_SECTION = /^## Diagrams\n([\s\S]*?)(?=^## |(?![\s\S]))/m;
const YAML_BLOCK = /^```yaml\n([\s\S]*?)\n```/m;
const REFERENCE = /^\{([^{}]+)\}$/;

const BASE_DESIGN_PATH = fileURLToPath(new URL('../DESIGN.md', import.meta.url));
const PROJECT_DESIGN_PATHS = ['DESIGN.md', join('docs', 'DESIGN.md')];
const PROFILES = ['technical-minimal', 'infographic', 'blueprint', 'whiteboard'];
const FONT_IDS = new Map([['sans-serif', 2], ['monospace', 3], ['handwritten', 5]]);

export const REQUIRED_ROLES = [
  'primary',
  'secondary',
  'tertiary',
  'start',
  'end',
  'warning',
  'decision',
  'ai',
  'inactive',
  'error',
  'title',
  'subtitle',
  'body',
  'text-on-light',
  'text-on-dark',
  'code',
  'structure',
  'marker',
  'label-background',
  'participant',
  'actor',
  'message-sync',
  'message-async',
  'message-return',
  'lifeline',
  'activation',
  'frame',
  'participant-external',
  'zone',
  'note',
  'step',
  'frame-tag',
  'label-background-in-frame',
  'frame-divider',
  'error-return',
  'store',
  'table-row',
  'key-badge',
  'foreign-key-badge',
  'relationship',
];

function parseYamlOrEmpty(source) {
  return source === undefined ? {} : parse(source) ?? {};
}

export function parseDesign(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const frontMatter = FRONT_MATTER.exec(normalized);
  const diagramsSection = DIAGRAMS_SECTION.exec(normalized);
  const yamlBlock = diagramsSection && YAML_BLOCK.exec(diagramsSection[1]);

  return {
    tokens: parseYamlOrEmpty(frontMatter?.[1]),
    diagrams: parseYamlOrEmpty(yamlBlock?.[1]),
  };
}

function lookup(document, referencePath) {
  return referencePath.split('.').reduce((node, key) => node?.[key], document);
}

function resolveReference(referencePath, document, referenceStack) {
  if (referenceStack.includes(referencePath)) {
    throw new Error(`Circular design reference: {${referencePath}}`);
  }
  const target = lookup(document, referencePath);
  if (target === undefined) {
    throw new Error(`Broken design reference: {${referencePath}}`);
  }
  return resolveReferences(target, document, [...referenceStack, referencePath]);
}

function resolveReferences(node, document, referenceStack = []) {
  if (typeof node === 'string') {
    const reference = REFERENCE.exec(node);
    return reference ? resolveReference(reference[1], document, referenceStack) : node;
  }
  if (Array.isArray(node)) {
    return node.map((item) => resolveReferences(item, document, referenceStack));
  }
  if (node !== null && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node).map(([key, value]) => [key, resolveReferences(value, document, referenceStack)]),
    );
  }
  return node;
}

function assertRequiredRoles(design) {
  const missingRoles = REQUIRED_ROLES.filter((role) => !design.components?.[role]);
  if (missingRoles.length > 0) {
    throw new Error(`Design is missing required roles: ${missingRoles.join(', ')}`);
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function mergeDeep(base, override) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(override)) {
    merged[key] = isPlainObject(base[key]) && isPlainObject(value) ? mergeDeep(base[key], value) : value;
  }
  return merged;
}

function findProjectDesignPath(projectDir) {
  return PROJECT_DESIGN_PATHS.map((relativePath) => join(projectDir, relativePath)).find((candidate) =>
    existsSync(candidate),
  );
}

function toDocument({ tokens, diagrams }) {
  return { ...tokens, diagrams };
}

function readDesign(path) {
  return toDocument(parseDesign(readFileSync(path, 'utf8')));
}

export function resolveDesign({ explicitPath, projectDir, basePath = BASE_DESIGN_PATH, defaultProfile } = {}) {
  let base = readDesign(basePath);
  const overridePath = explicitPath ?? (projectDir && findProjectDesignPath(projectDir));
  const override = overridePath ? readDesign(overridePath) : {};
  const profile = overridePath ? override.diagrams.profile : defaultProfile;
  if (profile !== undefined) {
    if (!PROFILES.includes(profile)) {
      throw new Error(`Unknown diagram profile "${profile}". Choose ${PROFILES.join(', ')}.`);
    }
    base = mergeDeep(base, readDesign(new URL(`../styles/${profile}/DESIGN.md`, import.meta.url)));
  }
  const document = mergeDeep(base, override);
  const design = resolveReferences(document, document);
  const font = design.diagrams.fontFamily;
  if (typeof font === 'string') {
    if (!FONT_IDS.has(font)) throw new Error(`Unknown diagram font "${font}". Use sans-serif, monospace or handwritten.`);
    design.diagrams.fontFamily = FONT_IDS.get(font);
  }
  assertRequiredRoles(design);
  return design;
}
