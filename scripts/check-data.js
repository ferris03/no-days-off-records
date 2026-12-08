import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validate } from '../src/lib/catalog.js';

const dir = new URL('../src/data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, dir), 'utf8'));

export const loadAll = () => ({
  site: read('site'), releases: read('releases'), radio: read('radio'), artists: read('artists'), events: read('events'),
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = validate(loadAll(), { exists: (p) => existsSync(new URL(`public${p}`, new URL('../', import.meta.url))) });
  if (errors.length) {
    console.error('Data check failed:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  console.log('Data check passed.');
}
