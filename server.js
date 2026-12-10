// Local server for the builder pages (banner / mix-in / hero preview and the variable window builder).
// No dependencies: `npm start`, then open http://localhost:3100/ (change the port with PORT, see README).
//
// It serves three folders of the extension as ordinary web pages, so the builders work without installing
// the extension and a browser agent can drive them like any website. Nothing else is exposed.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const EXT = path.join(ROOT, 'extension');
const PAGES = new Set(['banner-preview', 'var-window', 'shared']);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.map': 'application/json; charset=utf-8',
};

// The previews load the site's stylesheets, fonts and images, and are <iframe srcdoc> frames that inherit this
// policy (including <base href>), so it has to allow https for those. Scripts stay limited to this server.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https:",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  "connect-src 'self' https:",
  "frame-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri https:",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const INDEX = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Content Builder Tools</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 640px; margin: 48px auto; padding: 0 20px; }
  h1 { font-size: 24px; margin-bottom: 4px; } p { color: #64748b; margin-top: 0; }
  a.tool { display: block; padding: 14px 16px; margin: 10px 0; border: 1px solid #cbd5e1; border-radius: 10px; text-decoration: none; color: inherit; }
  a.tool:hover { border-color: #22c55e; } a.tool b { display: block; } a.tool span { color: #64748b; font-size: 14px; }
</style></head><body>
<h1>Content Builder Tools</h1><p>Preview and check site content before it goes live.</p>
<a class="tool" href="/banner-preview/index.html"><b>Category banner</b><span>Preview a category page banner at every viewport</span></a>
<a class="tool" href="/banner-preview/index.html?tool=mixin"><b>Mix-in ad</b><span>A card in the product grid</span></a>
<a class="tool" href="/banner-preview/index.html?tool=hero"><b>Hero slide</b><span>A home page carousel slide</span></a>
<a class="tool" href="/var-window/index.html"><b>Variable windows</b><span>A row of promotional windows</span></a>
</body></html>`;

/** Reads KEY=VALUE lines from .env.local then .env; real environment variables win. */
function loadEnv() {
  for (const name of ['.env.local', '.env']) {
    const file = path.join(ROOT, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const t = line.trim();
      const i = t.indexOf('=');
      if (!t || t.startsWith('#') || i <= 0) continue;
      const key = t.slice(0, i).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue;
      process.env[key] = t.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    }
  }
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...headers,
  });
  res.end(body);
}

export function createToolsServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });

    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { return send(res, 400, 'Bad request'); }
    if (pathname === '/') return send(res, 200, req.method === 'HEAD' ? '' : INDEX, { 'Content-Type': TYPES['.html'], 'Content-Security-Policy': CSP });

    // Only the page folders, no dotfiles, and nothing that resolves outside them.
    const parts = pathname.split('/').filter(Boolean);
    if (!PAGES.has(parts[0]) || parts.some((p) => p.startsWith('.') || p.includes('\0'))) return send(res, 404, 'Not found');
    let file = path.resolve(EXT, ...parts);
    const base = path.resolve(EXT, parts[0]) + path.sep;
    if (!file.startsWith(base) && file !== base.slice(0, -1)) return send(res, 404, 'Not found');
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, 'Not found');

    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Content-Security-Policy': CSP };
    if (req.method === 'HEAD') return send(res, 200, '', headers);
    send(res, 200, fs.readFileSync(file), headers);
  });
}

// Start only when run directly (`npm start`), not when a test imports createToolsServer.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  loadEnv();
  const port = Number(process.env.PORT) || 3100;
  const server = createToolsServer();
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') console.error(`Port ${port} is already in use. Set PORT in .env.local (or the environment) to use another.`);
    else console.error(err);
    process.exit(1);
  });
  // Loopback only: these pages are for the person at this machine.
  server.listen(port, '127.0.0.1', () => {
    console.log(`Content Builder Tools: http://localhost:${port}/`);
  });
}
