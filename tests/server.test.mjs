// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { createToolsServer } from '../server.js';

async function withServer(fn) {
  const server = createToolsServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}

test('serves the landing page and the builder pages with their own CSP', async () => {
  await withServer(async (base) => {
    for (const p of ['/', '/banner-preview/index.html', '/banner-preview/', '/var-window/index.html', '/pdp-builder/index.html', '/pdp-builder/app.js', '/landing-builder/index.html', '/landing-builder/sample.js','/banner-preview/app.js', '/shared/builders/render.js']) {
      const r = await fetch(base + p);
      assert.equal(r.status, 200, p);
      assert.match(r.headers.get('content-security-policy'), /style-src 'self' 'unsafe-inline' https:/, p);
    }
    const js = await fetch(base + '/banner-preview/app.js');
    assert.match(js.headers.get('content-type'), /javascript/);
  });
});

test('the policy lets an exported banner be imported with its images, and keeps images to the CDN and this server', async () => {
  await withServer(async (base) => {
    const csp = (await fetch(base + '/banner-preview/index.html')).headers.get('content-security-policy');
    const directive = (name) => (csp.match(new RegExp(`${name} ([^;]*)`)) || [, ''])[1].split(' ');
    // Import re-creates uploaded images with fetch(data:...), which connect-src must allow.
    assert.ok(directive('connect-src').includes('data:'), 'connect-src needs data: or importing loses uploaded images');
    // Images: this server, embedded data, uploaded files (blob:) and https (the CDN). Not plain http or localhost.
    assert.deepEqual(directive('img-src').sort(), ["'self'", 'blob:', 'data:', 'https:']);
  });
});

test('exposes only the page folders: not the manifest, README, dotfiles or the repository', async () => {
  await withServer(async (base) => {
    for (const p of ['/manifest.json', '/README.md', '/server.js', '/package.json', '/.env.local', '/.git/config', '/extension/manifest.json', '/new-stamp/index.html', '/popup.html']) {
      assert.equal((await fetch(base + p)).status, 404, p);
    }
  });
});

test('path traversal is refused', async () => {
  await withServer(async (base) => {
    for (const p of ['/banner-preview/../manifest.json', '/banner-preview/%2e%2e/manifest.json', '/shared/..%2f..%2fpackage.json', '/banner-preview/..%5c..%5cpackage.json']) {
      const r = await fetch(base + p);
      assert.notEqual(r.status, 200, p);
    }
  });
});

test('only GET and HEAD are allowed', async () => {
  await withServer(async (base) => {
    assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
    assert.equal((await fetch(base + '/', { method: 'HEAD' })).status, 200);
  });
});
