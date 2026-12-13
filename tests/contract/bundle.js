import { readFileSync } from 'node:fs';

export const spec = Bun.YAML.parse(readFileSync('dist/plex-open-api.yaml', 'utf8'));
