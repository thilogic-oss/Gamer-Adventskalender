import { cp, mkdir, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const target = new URL('docs/', root);
await mkdir(target, { recursive: true });
await cp(new URL('dist/', root), target, { recursive: true });
await writeFile(new URL('.nojekyll', target), '');
console.log('GitHub Pages: dist nach docs kopiert.');
