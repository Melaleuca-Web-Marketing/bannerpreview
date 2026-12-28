// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS, SLOT_KEYS } from '../extension/pdp-builder/components.js';
import { createRoot, createNode, addChild, removeNode, moveNode, duplicateNode, unwrapNode, wrapContent, find, count, normalize, canAdd, walk } from '../extension/pdp-builder/tree.js';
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
  assert.equal(normalize(null).type, 'page');
});

test('the Width Control Container is optional: components sit straight on the page, and the container can be added or dropped', () => {
  const root = createRoot();
  assert.equal(root.type, 'page');
  const cb = addChild(root, root.id, SLOT_KEYS.page, 'cb1');
  const list = addChild(root, root.id, SLOT_KEYS.page, 'benefits');
  assert.doesNotMatch(exportHtml(root), /o-widthControl/, 'no container unless one is added');
  assert.ok(exportHtml(root).startsWith('<article class="m-contentBlock'));
  // wrap everything, then take the container off again keeping its contents in order
  const box = wrapContent(root);
  assert.deepEqual(root.slots[SLOT_KEYS.page].map((n) => n.id), [box.id]);
  assert.deepEqual(box.slots[SLOT_KEYS.widthControl].map((n) => n.id), [cb.id, list.id]);
  assert.match(exportHtml(root), /^<div class="o-widthControl /);
  assert.equal(unwrapNode(root, box.id).id, cb.id);
  assert.deepEqual(root.slots[SLOT_KEYS.page].map((n) => n.id), [cb.id, list.id]);
  assert.equal(unwrapNode(root, cb.id), null, 'only a Width Control Container can be unwrapped');
  // a container can also be one component among others
  const other = addChild(root, root.id, SLOT_KEYS.page, 'widthControl');
  addChild(root, other.id, SLOT_KEYS.widthControl, 'richtext');
  assert.equal(count(root), 5);
});

test('builds saved with a Width Control Container as the root are converted: a plain one is unwrapped, one with options is kept', () => {
  const kids = [{ type: 'richtext', id: 'a' }, { type: 'cb1', id: 'b' }];
  const plain = normalize({ type: 'widthControl', id: 'r', slots: { [SLOT_KEYS.widthControl]: kids } });
  assert.equal(plain.type, 'page');
  assert.deepEqual(plain.slots[SLOT_KEYS.page].map((n) => n.id), ['a', 'b']);
  const custom = normalize({ type: 'widthControl', id: 'r', params: { containOnMobile: true }, slots: { [SLOT_KEYS.widthControl]: kids } });
  assert.equal(custom.slots[SLOT_KEYS.page].length, 1);
  assert.equal(custom.slots[SLOT_KEYS.page][0].type, 'widthControl');
  assert.equal(custom.slots[SLOT_KEYS.page][0].params.containOnMobile, true);
  assert.deepEqual(custom.slots[SLOT_KEYS.page][0].slots[SLOT_KEYS.widthControl].map((n) => n.id), ['a', 'b']);
  const again = normalize(JSON.parse(JSON.stringify(plain)));
  assert.deepEqual(again.slots[SLOT_KEYS.page].map((n) => n.id), ['a', 'b'], 'a converted build loads the same the second time');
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
  const ids = []; walk(root, (n) => { if (n.type !== 'page') ids.push(n.id); }); // the page root has no element of its own
  for (const id of ids) assert.ok(html.includes(`data-pdp="${id}"`), `no marker for ${id}`);
  assert.ok(!html.includes(`data-pdp="${root.id}"`));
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
  assert.equal((html.match(/<img class="m-benefitsList__image -centerImage" src="[^"]+icon-mint-0\d-enus\.png" alt="[^"]*" width="80" height="80">/g) || []).length, 3);
  assert.doesNotMatch(html, /-imageAlignment|mx-auto -centerImage/, 'the live item has no -imageAlignment class (it zeroes the image margin)');
  assert.equal((html.match(/ width="200" height="125">/g) || []).length, 3);
  const root = createRoot();
  const item = addChild(root, addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits').id, SLOT_KEYS.benefit, 'benefitItem');
  assert.doesNotMatch(renderTree(root), /width=/, 'no size attributes unless set');
});

test('items in a Preferred list carry no centering classes, as on the live 2-Pack page', () => {
  const root = createRoot();
  const list = addChild(root, root.id, SLOT_KEYS.widthControl, 'benefits');
  list.params.preferred = true;
  addChild(root, list.id, SLOT_KEYS.benefit, 'benefitItem');
  const html = renderTree(root);
  assert.match(html, /<li class="m-benefitsList__item"><img class="m-benefitsList__image" /);
  assert.doesNotMatch(html, /-centerImage/);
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

test('landing page mode: its own storage, full-width preview, no themes, and the page sets the mode', async () => {
  const { MODES, currentMode } = await import('../extension/pdp-builder/modes.js');
  assert.equal(currentMode(null).id, 'pdp', 'no page, no mode: the product page builder');
  assert.equal(currentMode({ documentElement: { dataset: {} } }).id, 'pdp');
  assert.equal(currentMode({ documentElement: { dataset: { builder: 'landing' } } }).id, 'landing');
  assert.notEqual(MODES.landing.storage, MODES.pdp.storage, 'saved builds are kept apart');
  assert.notEqual(MODES.landing.kind, MODES.pdp.kind, 'export files are not interchangeable');
  assert.equal(MODES.landing.themes, false);
  const root = createRoot();
  addChild(root, root.id, SLOT_KEYS.page, 'richtext');
  const contained = buildDoc(renderTree(root, { preview: true }));
  const full = buildDoc(renderTree(root, { preview: true }), { contained: false });
  assert.match(contained, /<div class="w-full max-w-contain mx-auto"><div id="pdp-root">/);
  assert.match(full, /<body><div id="pdp-root">/);
  assert.doesNotMatch(full, /max-w-contain/);
  const fs = await import('node:fs');
  const html = fs.readFileSync(new URL('../extension/landing-builder/index.html', import.meta.url), 'utf8');
  assert.match(html, /<html lang="en" data-builder="landing">/);
  assert.match(html, /src="\.\.\/pdp-builder\/app\.js"/);
});

test('landing page example: banner, then a Width Control Container of three callouts, then five ideas on a beige band', async () => {
  const { sampleTree: landing } = await import('../extension/landing-builder/sample.js');
  const tree = landing();
  assert.equal(tree.type, 'page');
  assert.deepEqual(tree.slots[SLOT_KEYS.page].map((n) => n.type), ['fullWidthBanner', 'widthControl', 'benefits']);
  const [banner, box, ideas] = tree.slots[SLOT_KEYS.page];
  const callouts = box.slots[SLOT_KEYS.widthControl][0];
  assert.equal(callouts.slots[SLOT_KEYS.benefit].length, 3);
  assert.equal(ideas.slots[SLOT_KEYS.benefit].length, 5);
  const html = exportHtml(tree);
  // the markup the stage page has for these blocks
  assert.match(html, /<div class="pb-10 lg:pb-20"><a href="#" data-testid="link-fullWidthBanner" class="m-fwBanner -h-lg -stackMobile">/);
  assert.match(html, /<div class="o-widthControl mx-auto w-full max-w-full md:max-w-contain to-md:px-10 md:py-40">/);
  assert.match(html, /<article class="m-benefitsList -horizontal -perRow3" style="background: rgb\(255, 255, 255\);">/);
  assert.match(html, /<article class="m-benefitsList -horizontal -perRow5" style="background: rgb\(247, 242, 238\);">/);
  assert.equal((html.match(/<li class="m-benefitsList__item -centerImage">/g) || []).length, 8);
  assert.doesNotMatch(html, /IMAGE_URL_HERE/, 'the example uses real images');
  assert.ok(banner.fields.mobileImage && banner.fields.tabletImage, 'banner has all three sizes');
  assert.deepEqual(JSON.parse(JSON.stringify(normalize(tree))), JSON.parse(JSON.stringify(tree)), 'normalizing the example changes nothing');
});

test('tool switcher: knows every builder and which one a page is', async () => {
  const { NAV_TOOLS, currentToolId } = await import('../extension/shared/tool-nav.js');
  assert.deepEqual(NAV_TOOLS.map((t) => t.id), ['banner', 'mixin', 'hero', 'varwindow', 'pdp', 'landing']);
  assert.equal(currentToolId('/landing-builder/index.html'), 'landing');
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
