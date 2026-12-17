import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { checkSite, publicRoot } from '../scripts/check.mjs';
import { createStaticServer } from '../scripts/serve.mjs';

test('Исходники и все ресурсы доступны без внешних временных ссылок', async () => {
  await checkSite();
});

test('Сайт работает в подпапке GitHub Pages и не раскрывает файлы проекта', async t => {
  const server = createStaticServer(publicRoot, '/CampBox');
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(origin + '/CampBox/');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /CampBox/);
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    const resource = await fetch(new URL(ref, response.url));
    assert.equal(resource.status, 200, ref);
    assert.ok((await resource.arrayBuffer()).byteLength > 0, ref);
  }
  const css = await fetch(origin + '/CampBox/ui-kit.css');
  assert.match(css.headers.get('content-type'), /text\/css/);
  for (const [, ref] of (await css.text()).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) {
    const resource = await fetch(new URL(ref, css.url));
    assert.equal(resource.status, 200, ref);
  }
  assert.equal((await fetch(origin + '/CampBox/assets/missing.png')).status, 404);
  assert.equal((await fetch(origin + '/package.json')).status, 404);
  assert.equal((await fetch(origin + '/CampBox/%2e%2e%2fpackage.json')).status, 403);
  assert.equal((await fetch(origin + '/CampBox/', { method: 'POST' })).status, 405);
});
