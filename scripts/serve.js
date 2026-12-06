// Tiny static file server (no dependencies). Browsers block ES modules and
// fetch() on file:// URLs, so the player needs to be served over http.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png',
};

export function startServer(port = 5173) {
  const server = http.createServer(async (req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const path = normalize(join(ROOT, urlPath === '/' ? '/player/index.html' : urlPath));
    if (!path.startsWith(normalize(ROOT))) { res.writeHead(403).end(); return; }
    try {
      const body = await readFile(path);
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

// Run directly: npm run preview [-- ep01]
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const ep = process.argv[2] ?? 'ep01';
  await startServer();
  console.log(`Preview: http://localhost:5173/player/index.html?ep=${ep}`);
}
