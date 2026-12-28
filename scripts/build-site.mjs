// Builds the static site: the builder pages as a plain folder of files that any web server can host.
//   npm run build:site            -> dist/site/
// The pages have no server-side code. Everything a person types stays in their browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE_FOLDERS = ['banner-preview', 'var-window', 'pdp-builder', 'landing-builder', 'shared'];

/** Writes the site into outDir (replacing it). Returns the list of files written, relative to outDir. */
export function buildSite(outDir = path.join(ROOT, 'dist', 'site')) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'site', 'index.html'), path.join(outDir, 'index.html'));
  for (const dir of PAGE_FOLDERS) fs.cpSync(path.join(ROOT, 'extension', dir), path.join(outDir, dir), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'docs', 'HOSTING.md'), path.join(outDir, 'HOSTING.md'));
  const out = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else out.push(path.relative(outDir, p).split(path.sep).join('/')); } };
  walk(outDir);
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = path.join(ROOT, 'dist', 'site');
  const files = buildSite(out);
  console.log(`Built ${files.length} files in ${path.relative(process.cwd(), out) || out}`);
}
