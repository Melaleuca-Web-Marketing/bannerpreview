// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bookmarkletHref, sanitizeBanners, sanitizeCss, isSiteOrigin, layoutFromClasses } from '../extension/banner-preview/import-data.js';

const extractor = fs.readFileSync(new URL('../extension/banner-preview/extract.js', import.meta.url), 'utf8');

test('the bookmarklet is valid JavaScript, carries the extractor, and also fetches the site stylesheet', () => {
  const href = bookmarkletHref('http://localhost:3100/banner-preview/index.html', extractor);
  assert.ok(href.startsWith('javascript:'));
  const code = decodeURIComponent(href.slice('javascript:'.length));
  new Function(code); // throws if it doesn't parse
  assert.match(code, /function extractBanners/);
  assert.doesNotMatch(code, /\bexport\b/);
  assert.match(code, /\/productstore\/css\/app\.css/);
  assert.match(code, /http:\/\/localhost:3100/);
});

test('only live-site pages may send data to the builder', () => {
  for (const o of ['https://www.melaleuca.com', 'https://usifhqpsagqat01.melaleuca.net', 'https://shop.melaleuca.com']) assert.equal(isSiteOrigin(o), true, o);
  for (const o of ['http://www.melaleuca.com', 'https://melaleuca.com.evil.io', 'https://evil-melaleuca.com', 'null', '', undefined]) assert.equal(isSiteOrigin(o), false, String(o));
});

test('the stylesheet is only accepted as plausible CSS text of a sane size', () => {
  const css = '.pl-20{padding-left:20px}'.repeat(100);
  assert.equal(sanitizeCss({ text: css }), css);
  assert.equal(sanitizeCss(null), '');
  assert.equal(sanitizeCss({ text: 'short' }), '');
  assert.equal(sanitizeCss({ text: 'x'.repeat(5000) }), '');           // no CSS rules in it
  assert.equal(sanitizeCss({ text: '{'.padEnd(21e6, 'a') }), '');       // far larger than any real stylesheet
  assert.equal(sanitizeCss({ text: { not: 'a string' } }), '');
});

test('banners from outside are reduced to the expected fields', () => {
  const out = sanitizeBanners([
    { template: 'hero', html: '<p>x</p>', images: { desktop: 'javascript:alert(1)', small: 'https://a/b.png' }, cta: { color: 'red; x', text: 'Go' }, lang: '<bad>', extra: 'dropped' },
    { template: 'unknown', html: 'y' }, null, 'str', { template: 'category', html: '   ' },
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].images.desktop, '');
  assert.equal(out[0].images.small, 'https://a/b.png');
  assert.equal(out[0].cta.color, 'bg-green');
  assert.equal(out[0].lang, '');
  assert.equal('extra' in out[0], false);
});

test('layout is read back from the live banner classes', () => {
  assert.deepEqual(layoutFromClasses('m-fwBanner -h-md', 'm-fwBanner__row -columns -w-lg -center pt-8', 'banner'),
    { height: '-h-md', width: '-w-lg', align: '-center', valign: '', extra: 'pt-8' });
});
