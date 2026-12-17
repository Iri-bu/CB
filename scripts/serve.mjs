import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };

export function createStaticServer(root, base = '') {
  const absoluteRoot = path.resolve(root);
  const basePath = base ? '/' + base.replace(/^\/+|\/+$/g, '') : '';
  return createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { res.writeHead(400).end('Bad request'); return; }
    if (basePath && pathname === basePath) {
      res.writeHead(308, { Location: basePath + '/' }).end();
      return;
    }
    if (basePath && !pathname.startsWith(basePath + '/')) {
      res.writeHead(404).end('Not found'); return;
    }
    const relative = pathname.slice(basePath.length).replace(/^\/+/, '');
    const file = path.resolve(absoluteRoot, relative || 'index.html');
    if (file !== absoluteRoot && !file.startsWith(absoluteRoot + path.sep)) {
      res.writeHead(403).end('Forbidden'); return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) { res.writeHead(404).end('Not found'); return; }
      const content = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Content-Length': content.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not found');
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = Object.fromEntries(process.argv.slice(2).map(arg => arg.replace(/^--/, '').split('=')));
  const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)), args.dir || 'public');
  await stat(path.join(root, 'index.html'));
  const port = Number(args.port || process.env.PORT || 4173);
  const base = args.base || '';
  const server = createStaticServer(root, base);
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`CampBox: http://127.0.0.1:${port}${base}/`));
}
