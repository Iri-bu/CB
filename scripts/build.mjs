import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { checkSite, publicRoot, projectRoot } from './check.mjs';

await checkSite();
const destination = path.join(projectRoot, 'dist');
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(publicRoot, destination, { recursive: true });
await writeFile(path.join(destination, '.nojekyll'), '');
console.log('Готово: dist/ — статический сайт для GitHub Pages.');
