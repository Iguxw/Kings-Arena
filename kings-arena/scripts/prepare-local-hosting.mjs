import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

// A clean clone has no private hosting manifest. Use only local binding names.
// Never overwrite an existing installation's hosting configuration.
const manifest = fileURLToPath(new URL('../.openai/hosting.json', import.meta.url));
mkdirSync(dirname(manifest), { recursive: true });
try {
  writeFileSync(manifest, JSON.stringify({ d1: 'DB', r2: null }, null, 2) + '\n', { flag: 'wx' });
  console.log('Created local hosting manifest (DB binding only).');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}
