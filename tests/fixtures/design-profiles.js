import { readdirSync } from 'node:fs';

const styles = new URL('../../skills/diagram-design/styles/', import.meta.url);
export const designProfiles = readdirSync(styles, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
