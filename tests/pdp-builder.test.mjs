// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS, SLOT_KEYS } from '../extension/pdp-builder/components.js';
import { createRoot, createNode, addChild, removeNode, moveNode, duplicateNode, find, count, normalize, canAdd, walk } from '../extension/pdp-builder/tree.js';
import { renderTree, exportHtml, buildDoc } from '../extension/pdp-builder/render.js';
import { sampleTree } from '../extension/pdp-builder/sample.js';

// The sample uses real images; these tests need empty image fields.
function blankImages(tree) {
  walk(tree, (n) => { for (const k of ['image', 'tabletImage', 'mobileImage']) if (k in n.fields) n.fields[k] = ''; });
  return tree;
}

test('every slot only allows components that exist, and every component has defaults', () => {
  for (const [type, def] of Object.entries(COMPONENTS)) {
    for (const s of def.slots) for (const a of s.allow) assert.ok(COMPONENTS[a], `${type}.${s.key} allows unknown ${a}`);
    const n = createNode(type);
    for (const f of def.fields) assert.ok(f.key in n.fields, `${type}.${f.key}`);
    for (const p of def.params) assert.ok(p.key in n.params, `${type}.${p.key}`);
  }
});

test('adding follows the placeholder rules', () => {
  const root = createRoot();
  assert.ok(canAdd('widthControl', SLOT_KEYS.widthControl, 'cb1'));
  assert.ok(!canAdd('widthControl', SLOT_KEYS.widthControl, 'benefitItem'));
  const cb = addChild(root, root.id, SLOT_KEYS.widthControl, 'cb1');
  addChild(root, cb.id, SLOT_KEYS.cbLeft, 'cbRte');
  assert.throws(() => addChild(root, cb.id, SLOT_KEYS.cbLeft, 'benefits'), /can't go in/);
  assert.throws(() => addChild(root, root.id, 'no-such-slot', 'cb1'), /can't go in/);
  assert.equal(count(root), 3);
});

test('move, duplicate and remove keep the tree consistent; the root stays', () => {
  const root = createRoot();
  const a = addChild(root, root.id, SLOT_KEYS.widthControl, 'richtext');
  const b = addChild(root, root.id, SLOT_KEYS.widthControl, 'cb1');
  const kid = addChild(root, b.id, SLOT_KEYS.cbLeft, 'cbRte');
  assert.ok(moveNode(root, b.id, -1));
  assert.deepEqual(root.slots[SLOT_KEYS.widthControl].map((n) => n.id), [b.id, a.id]);
  assert.ok(!moveNode(root, b.id, -1), 'already first');
  const copy = duplicateNode(root, b.id);
  assert.notEqual(copy.id, b.id);
  assert.notEqual(copy.slots[SLOT_KEYS.cbLeft][0].id, kid.id, 'children get new ids');
  const ids = []; walk(root, (n) => ids.push(n.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(removeNode(root, copy.id));
  assert.ok(!find(root, copy.id));
  assert.ok(!removeNode(root, root.id));
});

test('normalize repairs a loaded tree: missing fields filled, unknown or misplaced children dropped', () => {
  const t = normalize({ type: 'widthControl', id: 'r', slots: { [SLOT_KEYS.widthControl]: [
    { type: 'benefitItem', id: 'x' },
    { type: 'nope', id: 'y' },
    { type: 'richtext', id: 'ok', fields: { description: '<p>Hi</p>' } },
  ] } });
  assert.deepEqual(t.slots[SLOT_KEYS.widthControl].map((n) => n.id), ['ok']);
  assert.ok('hideInMobileApp' in t.slots[SLOT_KEYS.widthControl][0].params);
  assert.equal(normalize(null).type, 'widthControl');
});

test('renders the Exceed Mints structure with the site\'s class names', () => {
  const html = exportHtml(sampleTree());
  assert.match(html, /^<div class="o-widthControl mx-auto w-full max-w-full md:max-w-contain">/);
  assert.match(html, /<article class="m-contentBlock -mobileSwap -w5050">/);
  assert.match(html, /<div class="m-contentBlock__columns py-0 -removeHorizontalPadding">/);
  assert.match(html, /<div class="m-contentBlock__col right-ee -top">/);
  assert.match(html, /<article class="m-benefitsList -horizontal -perRow3">/);
  assert.equal((html.match(/<li class="m-benefitsList__item -centerImage">/g) || []).length, 6);
  assert.match(html, /<div style="background-color: rgb\(246, 247, 248\);"><article class="m-benefitsList/);
  assert.match(html, /<div class="mb-10 lg:mb-20"><article class="m-benefitsList/);
});

test('the first Benefit List hides its header; the second shows the formatted title', () => {
  const html = exportHtml(sampleTree());
  assert.equal((html.match(/m-benefitsList__header/g) || []).length, 1);
  assert.match(html, /Favorite Flavor/);
});

test('export leaves image placeholders as IMAGE_URL_HERE and never includes preview markers', () => {
  const html = exportHtml(blankImages(sampleTree()));
  assert.match(html, /IMAGE_URL_HERE/);
  assert.doesNotMatch(html, /data-pdp|data:image/);
});

test('preview marks every component and fills empty images with stand-ins', () => {
  const root = blankImages(sampleTree());
  const html = renderTree(root, { preview: true });
  const ids = []; walk(root, (n) => ids.push(n.id));
  for (const id of ids) assert.ok(html.includes(`data-pdp="${id}"`), `no marker for ${id}`);
  assert.match(html, /data:image\/svg\+xml/);
  assert.doesNotMatch(html, /IMAGE_URL_HERE/);
});

test('options change the markup: grid, vertical list, columns, no desktop image', () => {
  const root = createRoot();
  const cb = addChild(root, root.id, SLOT_KEYS.widthControl, 'cb1');
  cb.params.layoutGrid = '40-60';
  const img = addChild(root, cb.id, SLOT_KEYS.cbRight, 'cbImage');
  img.fields.image = 'https://example.com/a.jpg';
  let html = renderTree(root);
  assert.match(html, /m-contentBlock -w4060/);
  assert.match(html, /background-image: url\('https:\/\/example.com\/a.jpg'\)/);
  img.params.noDesktopImage = true;
  html = renderTree(root);
  assert.doesNotMatch(html, /m-contentBlock__bg/);
  assert.doesNotMatch(html, /md:opacity-0/);
  const b = addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits');
  b.params.orientation = 'Vertical'; b.params.columns = '4';
  assert.match(renderTree(root), /m-benefitsList -vertical -perRow4/);
});

test('text from authors is escaped in attributes but HTML fields are passed through', () => {
  const root = createRoot();
  const item = addChild(root, addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits').id, SLOT_KEYS.benefit, 'benefitItem');
  item.fields.alt = 'a "quoted" <alt>';
  item.fields.description = '<p>Real <b>HTML</b></p>';
  const html = renderTree(root);
  assert.match(html, /alt="a &quot;quoted&quot; &lt;alt&gt;"/);
  assert.match(html, /<p>Real <b>HTML<\/b><\/p>/);
});

test('the preview document loads the given stylesheets and base URL', () => {
  const doc = buildDoc('<p>x</p>', { stylesheets: ['https://example.com/a.css'], baseHref: 'https://example.com/' });
  assert.match(doc, /<base href="https:\/\/example.com\/">/);
  assert.match(doc, /<link rel="stylesheet" href="https:\/\/example.com\/a.css">/);
  assert.match(doc, /<div id="pdp-root"><p>x<\/p><\/div>/);
});

test('the example uses the live images: one desktop background, one mobile picture, and no leftover placeholders', () => {
  const html = exportHtml(sampleTree());
  assert.doesNotMatch(html, /IMAGE_URL_HERE/);
  assert.equal((html.match(/header-mints-01-enus.jpg/g) || []).length, 1);
  assert.equal((html.match(/header-mints-01-mobile-enus.jpg/g) || []).length, 1);
  assert.match(html, /<picture class="a-genImg"><img src="[^"]+header-mints-01-mobile-enus.jpg"/);
});

test('the Full Width Banner is the category banner markup with the PDP options applied', () => {
  const html = exportHtml(sampleTree());
  assert.match(html, /<a href="#" data-testid="link-fullWidthBanner" class="m-fwBanner -h-md -stackMobile">/);
  assert.match(html, /<div class="m-fwBanner__row -columns -w-sm -right -middle pt-24">/);
  assert.equal((html.match(/<source srcset="[^"]+banner-bundle-01-enus\.jpg" media="\(min-width: (1024|768|576)px\)">/g) || []).length, 3);
  assert.match(html, /<source srcset="[^"]+banner-bundle-01-mobile-enus\.jpg" media="\(max-width: 575px\)">/);
});

test('banner options change the classes and a banner can sit in the Width Control Container', () => {
  const root = createRoot();
  const b = addChild(root, root.id, SLOT_KEYS.widthControl, 'fullWidthBanner');
  b.params.horizontalAlignment = 'Center'; b.params.verticalAlignment = 'Default'; b.params.size = 'None'; b.params.blockHeight = 'Large (380px)'; b.params.mobileStack = false;
  b.fields.link = '/productstore/x';
  const html = renderTree(root);
  assert.match(html, /<a href="\/productstore\/x" data-testid="link-fullWidthBanner" class="m-fwBanner -h-lg">/);
  assert.match(html, /class="m-fwBanner__row -columns -center"/);
  assert.ok(!canAdd('cb1', SLOT_KEYS.cbLeft, 'fullWidthBanner'));
});

test('benefit item images carry the width and height set on the image field', () => {
  const html = exportHtml(sampleTree());
  assert.equal((html.match(/<img class="m-benefitsList__image -imageAlignment mx-auto -centerImage" src="[^"]+icon-mint-0\d-enus\.png" alt="[^"]*" width="80" height="80">/g) || []).length, 3);
  assert.equal((html.match(/ width="200" height="125">/g) || []).length, 3);
  const root = createRoot();
  const item = addChild(root, addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits').id, SLOT_KEYS.benefit, 'benefitItem');
  assert.doesNotMatch(renderTree(root), /width=/, 'no size attributes unless set');
});

test('brand themes: none by default, known ids only, custom links accept a pasted <link> tag', async () => {
  const { emptyThemes, normalizeThemes, themeStylesheets, themeNames, THEMES } = await import('../extension/pdp-builder/themes.js');
  assert.deepEqual(themeStylesheets(emptyThemes()), []);
  assert.deepEqual(themeStylesheets(undefined), []);
  const t = normalizeThemes({ selected: ['benefitListImgBg', 'nope'], custom: '<link rel="stylesheet" href="https://example.com/a.css">\nnot a url\nhttps://example.com/b.css' });
  assert.deepEqual(t.selected, ['benefitListImgBg']);
  assert.deepEqual(themeStylesheets(t), [THEMES[0].href, 'https://example.com/a.css', 'https://example.com/b.css']);
  assert.deepEqual(themeNames(t), ['Benefit List Enhancement with IMG Background']);
});

test('the Preferred option adds -preferred to the list, which is what the Benefit List themes key on', () => {
  const root = createRoot();
  const b = addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits');
  b.params.preferred = true; b.params.columns = '2';
  assert.match(renderTree(root), /<article class="m-benefitsList -horizontal -perRow2 -preferred">/);
  assert.notEqual(COMPONENTS.benefits.params.find((p) => p.key === 'preferred').renders, false, 'it is previewed, so it must not be flagged as not previewed');
});

test('tool switcher: knows every builder and which one a page is', async () => {
  const { NAV_TOOLS, currentToolId } = await import('../extension/shared/tool-nav.js');
  assert.deepEqual(NAV_TOOLS.map((t) => t.id), ['banner', 'mixin', 'hero', 'varwindow', 'pdp']);
  assert.equal(currentToolId('/banner-preview/index.html', ''), 'banner');
  assert.equal(currentToolId('/banner-preview/index.html', '?tool=mixin'), 'mixin');
  assert.equal(currentToolId('/banner-preview/index.html', '?tool=hero'), 'hero');
  assert.equal(currentToolId('/banner-preview/index.html', '?tool=bogus'), 'banner');
  assert.equal(currentToolId('/content-builders/var-window/index.html'), 'varwindow');
  assert.equal(currentToolId('/pdp-builder/index.html'), 'pdp');
});

test('tool switcher: every link points at a page that exists in the site', async () => {
  const { NAV_TOOLS } = await import('../extension/shared/tool-nav.js');
  const fs = await import('node:fs');
  const path = await import('node:path');
  for (const t of NAV_TOOLS) {
    const file = t.href.split('?')[0];
    assert.ok(fs.existsSync(path.join(import.meta.dirname, '..', 'extension', file)), `${t.name} -> ${file}`);
  }
});

test('wrapper backgrounds: content block layer, benefit list and banner carry their colors inline', () => {
  const root = createRoot();
  const cb = addChild(root, root.id, SLOT_KEYS.widthControl, 'cb1');
  cb.params.wrapperBackground = 'rgb(226, 227, 229)';
  addChild(root, cb.id, SLOT_KEYS.cbRight, 'cbRte');
  const list = addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits');
  list.params.wrapperBackground = 'rgb(185, 221, 230)';
  const banner = addChild(root, root.id, SLOT_KEYS.widthControl, 'fullWidthBanner');
  banner.fields.backgroundColor = '#b9dde6';
  const html = renderTree(root);
  assert.match(html, /<div class="m-contentBlock__backgrounds" style="background-color: rgb\(226, 227, 229\);"><\/div>/);
  assert.match(html, /<article class="m-benefitsList -horizontal -perRow3" style="background: rgb\(185, 221, 230\);">/);
  assert.match(html, /class="m-fwBanner -h-sm" style="background-color: #b9dde6;"/);
  const plain = renderTree(createRoot());
  assert.doesNotMatch(plain, /style=/);
});

test('an image shown as a picture (no desktop image) gets its desktop image from 1024px up', () => {
  const root = createRoot();
  const cb = addChild(root, root.id, SLOT_KEYS.widthControl, 'cb1');
  const img = addChild(root, cb.id, SLOT_KEYS.cbLeft, 'cbImage');
  Object.assign(img.fields, { image: 'https://example.com/d.jpg', mobileImage: 'https://example.com/m.jpg' });
  img.params.noDesktopImage = true;
  const html = renderTree(root);
  assert.match(html, /<picture class="a-genImg"><source srcset="https:\/\/example.com\/d.jpg" media="\(min-width: 1024px\)"><img src="https:\/\/example.com\/m.jpg"/);
  assert.doesNotMatch(html, /m-contentBlock__bg/);
});
