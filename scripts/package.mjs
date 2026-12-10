// Builds the two things to hand out, as zip files in dist/:
//   content-builder-tools-site-<version>.zip       the static site, for the person who manages the web server
//   content-builder-tools-extension-<version>.zip  the Chrome extension, for people who want the popup tools too
//   npm run package
// Zipping uses what the machine has: Windows tar / PowerShell, or `zip` elsewhere.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSite } from './build-site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'extension', 'manifest.json'), 'utf8')).version;

function zip(folder, zipFile) {
  fs.rmSync(zipFile, { force: true });
  const dir = path.dirname(zipFile);
  const name = path.basename(zipFile);
  const sub = path.basename(folder); // folder sits inside dist/, so relative paths avoid drive-letter trouble
  const attempts = [];
  if (process.platform === 'win32') {
    // Windows' own tar (bsdtar) writes zip files; Git Bash's GNU tar on PATH does not, so call it by full path.
    const winTar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    if (fs.existsSync(winTar)) attempts.push([winTar, ['-a', '-c', '-f', name, '-C', sub, '.'], dir]);
    attempts.push(['powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${path.join(folder, '*')}' -DestinationPath '${zipFile}' -Force`], dir]);
  } else {
    attempts.push(['zip', ['-q', '-r', zipFile, '.'], folder]);
    attempts.push(['bsdtar', ['-a', '-c', '-f', name, '-C', sub, '.'], dir]);
  }
  for (const [cmd, args, cwd] of attempts) {
    const r = spawnSync(cmd, args, { cwd, stdio: 'ignore' });
    if (r.status === 0 && fs.existsSync(zipFile) && fs.readFileSync(zipFile).subarray(0, 2).toString() === 'PK') return;
    fs.rmSync(zipFile, { force: true });
  }
  throw new Error(`Could not create ${name}. Zip the folder ${folder} by hand (right-click, Send to, Compressed folder).`);
}

fs.mkdirSync(DIST, { recursive: true });

const siteDir = path.join(DIST, 'site');
buildSite(siteDir);
zip(siteDir, path.join(DIST, `content-builder-tools-site-${version}.zip`));

const extDir = path.join(DIST, 'extension');
fs.rmSync(extDir, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'extension'), extDir, { recursive: true });
zip(extDir, path.join(DIST, `content-builder-tools-extension-${version}.zip`));

console.log(`\nDone (version ${version}). In ${path.relative(process.cwd(), DIST) || DIST}:`);
for (const f of fs.readdirSync(DIST).filter((n) => n.endsWith('.zip'))) console.log(`  ${f}  (${Math.round(fs.statSync(path.join(DIST, f)).size / 1024)} KB)`);
