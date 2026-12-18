import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDirectory = fileURLToPath(new URL('../skills/diagram-design', import.meta.url));
const skillPath = resolve(skillDirectory, 'SKILL.md');

test('SKILL.md declares the installable skill name and description', () => {
  const skill = readFileSync(skillPath, 'utf8').replace(/\r\n/g, '\n');
  assert.match(skill, /^---\nname: diagram-design\ndescription: \S[^\n]*\n---\n/);
});

test('the skill and its guides link to files inside the installable folder', () => {
  const guides = readdirSync(resolve(skillDirectory, 'references'), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => resolve(entry.parentPath, entry.name));

  for (const path of [skillPath, ...guides]) {
    const markdown = readFileSync(path, 'utf8');
    for (const [, link] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|#|mailto:)/.test(link)) continue;
      const target = resolve(dirname(path), link.split('#')[0]);
      const targetRelative = relative(skillDirectory, target);
      const message = `${relative(skillDirectory, path)} links to ${link}`;
      assert.ok(targetRelative !== '..' && !targetRelative.startsWith(`..${sep}`) && !isAbsolute(targetRelative), message);
      assert.ok(existsSync(target), `${message}, which is missing`);
    }
  }
});
