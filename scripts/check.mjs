import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export const publicRoot = path.join(projectRoot, 'public');

export async function checkSite(root = publicRoot) {
  const names = ['index.html', 'ui-kit.css', 'ui-kit.js', 'app.js'];
  const sources = await Promise.all(names.map(name => readFile(path.join(root, name), 'utf8')));
  for (const name of ['ui-kit.js', 'app.js']) {
    execFileSync(process.execPath, ['--check', path.join(root, name)], { stdio: 'pipe' });
  }
  const combined = sources.join('\n');
  if (/https:\/\/www\.figma\.com\/api\/mcp\/asset\//.test(combined)) {
    throw new Error('В исходниках остались временные URL ассетов Figma');
  }
  const refs = new Set([...combined.matchAll(/assets\/([\w.-]+\.(?:png|svg|ttf))/g)].map(m => m[1]));
  // These assets are supplied dynamically by UI.icon and the product component.
  for (const match of combined.matchAll(/['"]((?:[a-f0-9]{16}\.(?:png|svg)|Roboto-\d+\.ttf))['"]/g)) refs.add(match[1]);
  for (const name of refs) {
    const info = await stat(path.join(root, 'assets', name));
    if (!info.isFile() || info.size === 0) throw new Error(`Пустой ассет: ${name}`);
  }
  for (const ref of sources[0].matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^(?:https?:|data:)/.test(ref[1])) continue;
    if (ref[1].startsWith('/')) throw new Error(`Абсолютный путь ломает GitHub Pages: ${ref[1]}`);
    await stat(path.join(root, ref[1]));
  }
  const files = await readdir(root);
  if (files.some(name => ['previous.html', 'with-profiles.html', 'CampBox.html'].includes(name))) {
    throw new Error('В публикуемую папку попал архивный или сгенерированный прототип');
  }
  console.log(`Проверено: ${names.length} исходных файла, ${refs.size} используемых ассетов.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkSite();
}
