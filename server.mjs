// Servidor local do front-end Rasgou (sem dependências).
// - Serve os arquivos estáticos desta pasta (index.html, assets/, nyzor/, livedrops/, evento/, avatar/)
// - Rotas do SPA (/packs, /arena, /pasta...) caem no index.html
// - /v1/* (API) e /cdn/* (imagens das cartas) são repassados para o UPSTREAM
//
// Uso:  node server.mjs            -> http://localhost:5173
//       PORT=8080 UPSTREAM=http://localhost:3000 node server.mjs

import http from 'node:http';
import https from 'node:https';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 5173);
const UPSTREAM = new URL(process.env.UPSTREAM || 'https://rasgou.com');
const PROXY_PREFIXES = ['/v1/', '/cdn/'];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json',
};

function proxy(req, res) {
  const client = UPSTREAM.protocol === 'https:' ? https : http;
  const headers = { ...req.headers, host: UPSTREAM.host };
  delete headers.origin; delete headers.referer;
  const up = client.request(
    { hostname: UPSTREAM.hostname, port: UPSTREAM.port || undefined, path: req.url, method: req.method, headers },
    (upRes) => {
      const h = { ...upRes.headers };
      // Cookies de produção vêm com Secure/Domain; ajusta para funcionarem em http://localhost
      if (h['set-cookie']) {
        h['set-cookie'] = h['set-cookie'].map((c) =>
          c.replace(/;\s*Domain=[^;]+/gi, '').replace(/;\s*Secure/gi, '').replace(/SameSite=None/gi, 'SameSite=Lax'));
      }
      res.writeHead(upRes.statusCode || 502, h);
      upRes.pipe(res); // inclui streams (EventSource da Arena)
    },
  );
  up.on('error', (e) => { res.writeHead(502, { 'content-type': 'text/plain' }); res.end('Proxy error: ' + e.message); });
  req.pipe(up);
}

function serveFile(res, file, status = 200) {
  res.writeHead(status, {
    'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
    'cache-control': file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (PROXY_PREFIXES.some((p) => path.startsWith(p))) return proxy(req, res);

  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    if (statSync(file).isFile()) return serveFile(res, file);
  } catch {}
  if (extname(path)) { res.writeHead(404); return res.end('Not found'); }
  serveFile(res, join(ROOT, 'index.html')); // fallback do SPA
}).on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`A porta ${PORT} já está em uso (o site provavelmente já está rodando em http://localhost:${PORT}).`);
    console.error(`Use outra porta:  PORT=5174 node server.mjs`);
    process.exit(1);
  }
  throw e;
}).listen(PORT, () => {
  console.log(`Rasgou local em http://localhost:${PORT}  (API/CDN -> ${UPSTREAM.origin})`);
});
