// Checks that the built static site is complete on its own: everything the pages load is in the folder.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSite } from '../scripts/build-site.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbt-site-'));
const files = buildSite(dir);
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

test('contains the landing page, the page folders and the hosting guide, and nothing else', () => {
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('HOSTING.md'));
  assert.ok(files.includes('banner-preview/index.html'));
  assert.ok(files.includes('var-window/index.html'));
  assert.ok(files.includes('pdp-builder/index.html'));
  assert.ok(files.includes('landing-builder/index.html'));
  assert.ok(files.includes('shared/builders/render.js'));
  for (const f of files) assert.match(f, /^(index\.html|HOSTING\.md|banner-preview\/|var-window\/|pdp-builder\/|landing-builder\/|shared\/)/, f);
  assert.ok(!files.some((f) => /manifest\.json|popup|background|content\.js|new-stamp|sku-jump/.test(f)), 'extension-only files leaked into the site');
});

test('every relative import and page reference points at a file in the site', () => {
  const missing = [];
  const check = (from, ref) => {
    if (!/^\.{1,2}\//.test(ref) && !/^[\w-]+\.(js|css|html)$/.test(ref)) return; // only relative references
    const target = path.normalize(path.join(dir, path.dirname(from), ref.split(/[?#]/)[0]));
    if (!fs.existsSync(target)) missing.push(`${from} -> ${ref}`);
  };
  for (const f of files.filter((x) => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) check(f, m[1]);
  }
  for (const f of files.filter((x) => x.endsWith('.html') && x !== 'HOSTING.md')) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/(?:src|href)=["']([^"':]+?)["']/g)) if (!m[1].startsWith('#')) check(f, m[1]);
  }
  assert.deepEqual(missing, []);
});

test('uses relative links only, so it works under any folder on the web server', () => {
  for (const f of files.filter((x) => x.endsWith('.html'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.doesNotMatch(src, /(?:src|href)=["']\/(?!\/)/, `${f} has a root-relative link`);
  }
});
