// Local preview of public/ with the same URL rules as Cloudflare's static assets
// (html_handling: auto-trailing-slash): /ui-ux/components → public/ui-ux/components.html,
// /ui-ux/ → public/ui-ux/index.html, /ui-ux → 307 /ui-ux/, *.html → 307 without .html.
// Usage: node tools/serve.mjs [port]      (also imported by tools/qa.mjs)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(fileURLToPath(import.meta.url), '../../public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };
const isFile = async p => { try { return (await stat(p)).isFile(); } catch { return false; } };

async function lookup(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return { status: 400 }; }
  if (p.includes('..') || p.includes('\0')) return { status: 400 };
  if (p.endsWith('/index.html')) return { redirect: p.slice(0, -'index.html'.length) };
  if (p.endsWith('.html') && await isFile(join(ROOT, p))) return { redirect: p.slice(0, -5) };
  if (p.endsWith('/')) { const f = join(ROOT, p, 'index.html'); return await isFile(f) ? { file: f } : { status: 404 }; }
  if (await isFile(join(ROOT, p))) return { file: join(ROOT, p) };
  if (await isFile(join(ROOT, p + '.html'))) return { file: join(ROOT, p + '.html') };
  if (await isFile(join(ROOT, p, 'index.html'))) return { redirect: p + '/' };
  return { status: 404 };
}

export function serve(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://x');
      const r = await lookup(u.pathname);
      if (r.redirect) { res.writeHead(307, { location: r.redirect + u.search }); return res.end(); }
      let file = r.file, status = 200;
      if (!file) { status = r.status || 404; file = join(ROOT, '404.html'); if (!await isFile(file)) { res.writeHead(status); return res.end('not found'); } }
      res.writeHead(status, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(file));
    } catch (e) {
      // A bad request must not take the preview server down.
      console.error(req.url, e.message);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = await serve(+process.argv[2] || 8080);
  console.log(`http://127.0.0.1:${s.address().port}/`);
}
