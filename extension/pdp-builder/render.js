// Turns a build's component tree into the markup the product page renders for it.
// Modelled on the Exceed Mints 3-Pack "About this Product" section (see docs/PDP-COMPONENTS.md). Pure strings, no DOM.
//
// opts.preview     true: stand-in images for empty image fields and a data-pdp attribute on each component
//                  (so a click in the preview selects it). false: the HTML to hand over.
// Class names marked "inferred" are our reading of the live markup, not confirmed against the site's view code.

import { COMPONENTS, SLOT_KEYS, BANNER_HEIGHTS, BANNER_WIDTHS, BANNER_HALIGN, BANNER_VALIGN } from "./components.js";

export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A flat stand-in picture as a data: URL, so an empty image field still shows its shape in the preview. */
export function placeholderImage(w, h, label = "Image") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#cfd8dc"/><path d="M0 0L${w} ${h}M${w} 0L0 ${h}" stroke="#b0bec5" stroke-width="2"/><text x="50%" y="50%" fill="#546e7a" font-family="sans-serif" font-size="${Math.max(14, Math.round(h / 12))}" text-anchor="middle" dominant-baseline="middle">${label} ${w}×${h}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const IMAGE_TODO = "IMAGE_URL_HERE";

function img(url, opts, w, h, label) {
  if (url) return url;
  return opts.preview ? placeholderImage(w, h, label) : IMAGE_TODO;
}

const classes = (...parts) => parts.flat().filter(Boolean).join(" ");

function mark(html, id, opts) {
  if (!opts.preview) return html;
  return html.replace(/^(\s*<[a-zA-Z][a-zA-Z0-9]*)/, `$1 data-pdp="${esc(id)}"`);
}

const slotHtml = (node, key, opts, ctx) => (node.slots[key] || []).map((c) => renderNode(c, opts, ctx)).join("");

// ---- the components ---------------------------------------------------------------------------------

const RENDERERS = {
  // The root: just its children, no element of its own (the About placeholder is already 1170px wide on the page).
  page(node, opts) {
    return slotHtml(node, SLOT_KEYS.page, opts, {});
  },

  widthControl(node, opts) {
    const p = node.params;
    const cls = classes(
      "o-widthControl mx-auto w-full",
      p.containOnMobile ? "max-w-contain" : "max-w-full",
      p.containOnDesktop ? "md:max-w-contain" : "md:max-w-full",
      p.widthClassOverride,
    );
    return `<div class="${esc(cls)}">${slotHtml(node, SLOT_KEYS.widthControl, opts, {})}</div>`;
  },

  richtext(node) {
    return `<div class="m-rte">${node.fields.description || ""}</div>`;
  },

  cb1(node, opts) {
    const p = node.params;
    const left = node.slots[SLOT_KEYS.cbLeft] || [];
    const right = node.slots[SLOT_KEYS.cbRight] || [];
    const grid = p.layoutGrid ? "-w" + String(p.layoutGrid).replace("-", "") : "";
    const cls = classes("m-contentBlock", p.mobileSwap && "-mobileSwap", grid);
    // The desktop background comes from the first Content Block Image that has one.
    const bgNode = [...left, ...right].find((n) => n.type === "cbImage" && !n.params.noDesktopImage);
    const wrapStyle = p.wrapperBackground ? ` style="background-color: ${esc(p.wrapperBackground)};"` : "";
    const bgLayer = bgNode ? `<div class="m-contentBlock__bg -desktop" style="background-image: url('${esc(img(bgNode.fields.image, opts, 1170, 528, "Desktop"))}');"></div>` : "";
    const bg = bgLayer || wrapStyle ? `<div class="m-contentBlock__backgrounds"${wrapStyle}>${bgLayer}</div>` : "";
    const colCls = classes("m-contentBlock__columns", p.removeVerticalPadding && "py-0", p.removeDefaultPadding && "-removeHorizontalPadding");
    const col = (nodes, first) => {
      const inner = nodes.map((n) => renderNode(n, opts, { cb1: p })).join("");
      return `<div class="${classes("m-contentBlock__col", first && "right-ee", "-top")}">${inner}</div>`;
    };
    return `<article class="${cls}">${bg}<div class="${colCls}">${col(left, true)}${col(right, false)}</div></article>`;
  },

  cbRte(node) {
    return `<div class="m-contentBlock__rte"><div class="m-rte">${node.fields.description || ""}</div></div>`;
  },
  cbImage(node, opts, ctx = {}) {
    const f = node.fields;
    const p = node.params;
    const cb1 = ctx.cb1 || {};
    const hide = p.noDesktopImage ? "" : p.useHiddenInsteadOfOpacity ? "md:hidden" : "md:opacity-0";
    // The live picture holds just the mobile image (the desktop image is the background above); a tablet image, if set, shows from 576px.
    // With "No desktop image" the picture is what shows on desktop, so it gets the desktop image from 1024px up (as on the live pages).
    const desktopSrc = p.noDesktopImage && f.image ? `<source srcset="${esc(f.image)}" media="(min-width: 1024px)">` : "";
    const tablet = desktopSrc + (f.tabletImage ? `<source srcset="${esc(f.tabletImage)}" media="(min-width: 576px)">` : "");
    const mobile = img(f.mobileImage || f.tabletImage || f.image, opts, 415, 415, "Mobile");
    const mediaCls = classes("m-contentBlock__media object-top w-full", hide, cb1.noMobileImage && "hidden md:block");
    return `<div class="${mediaCls}"><picture class="a-genImg">${tablet}<img src="${esc(mobile)}" alt="${esc(f.alt)}" class="a-genImg__img"></picture></div>`;
  },
  cbVideo() {
    return `<div class="m-contentBlock__media w-full" style="padding:40px;text-align:center;background:#eceff1;color:#546e7a;font:14px sans-serif">Content Block Video (not previewed)</div>`;
  },

  fullWidthBanner(node, opts) {
    const f = node.fields;
    const p = node.params;
    const desktop = img(f.image, opts, 1170, 272, "Desktop");
    const tablet = f.tabletImage || desktop;
    const mobile = f.mobileImage || f.tabletImage || desktop;
    const mobileSrc = f.mobileImage || f.tabletImage || f.image ? mobile : img("", opts, 415, 200, "Mobile");
    const bannerCls = classes("m-fwBanner", BANNER_HEIGHTS[p.blockHeight], p.mobileStack && "-stackMobile");
    const rowCls = classes("m-fwBanner__row -columns", BANNER_WIDTHS[p.size], BANNER_HALIGN[p.horizontalAlignment], BANNER_VALIGN[p.verticalAlignment], p.rowClasses);
    const sources = [["(min-width: 1024px)", desktop], ["(min-width: 768px)", tablet], ["(min-width: 576px)", tablet], ["(max-width: 575px)", mobileSrc]]
      .map(([m, s]) => `<source srcset="${esc(s)}" media="${m}">`).join("");
    const bannerStyle = f.backgroundColor ? ` style="background-color: ${esc(f.backgroundColor)};"` : "";
    return `<a href="${esc(f.link || "#")}" data-testid="link-fullWidthBanner" class="${bannerCls}"${bannerStyle}><div class="m-fwBanner__row -media"><picture class="a-genImg">${sources}<img src="${esc(desktop)}" alt="${esc(f.alt)}" class="a-genImg__img"></picture></div><div class="${rowCls}"><div class="m-fwBanner__columns"><div class="m-fwBanner__col -content"><div class="m-fwBanner__rte"><div class="m-rte">${f.body || ""}</div></div></div></div></div></a>`;
  },

  benefits(node, opts) {
    const p = node.params;
    const cls = classes(
      "m-benefitsList",
      p.orientation === "Vertical" ? "-vertical" : "-horizontal",
      "-perRow" + (p.columns || "3"),
      p.preferred && "-preferred",
      p.border && "-border",
    );
    const title = node.fields.formattedTitle;
    const header = title && !p.hideHeader ? `<header class="m-benefitsList__header"><div class="text-center">${title}</div></header>` : "";
    const style = p.wrapperBackground ? ` style="background: ${esc(p.wrapperBackground)};"` : "";
    return `<article class="${cls}"${style}>${header}<ul class="m-benefitsList__list">${slotHtml(node, SLOT_KEYS.benefit, opts, { preferred: !!p.preferred })}</ul></article>`;
  },

  benefitItem(node, opts, ctx = {}) {
    const f = node.fields;
    // Read from the 2-Pack page on stage: an item with ImageAlignment=Center renders li and img as just `-centerImage`; an item in a
    // Preferred list (no ImageAlignment) has no centering classes. The `-imageAlignment mx-auto` classes from the Exceed Mints markup
    // zero the image's bottom margin, so the icons sat 16-18px closer to their text than on the page.
    const center = !ctx.preferred;
    const cta = f.ctaUrl ? `<a href="${esc(f.ctaUrl)}" class="m-benefitsList__cta">${esc(f.ctaText || f.ctaUrl)}</a>` : "";
    const size = (f.imageWidth ? ` width="${esc(f.imageWidth)}"` : "") + (f.imageHeight ? ` height="${esc(f.imageHeight)}"` : "");
    const src = f.image || opts.preview ? img(f.image, opts, Number(f.imageWidth) || 120, Number(f.imageHeight) || 120, "Item") : IMAGE_TODO;
    const imageTag = `<img class="${classes("m-benefitsList__image", center && "-centerImage")}" src="${esc(src)}" alt="${esc(f.alt)}"${size}>`;
    return `<li class="${classes("m-benefitsList__item", center && "-centerImage")}">${imageTag}<div class="m-benefitsList__description">${f.description || ""}${cta}</div></li>`;
  },
};

/** One component and everything nested in it. */
export function renderNode(node, opts = {}, ctx = {}) {
  const def = COMPONENTS[node.type];
  if (!def) return "";
  let html = RENDERERS[node.type](node, opts, ctx);
  if (node.type === "page") return html; // no element to wrap or mark
  const w = node.wrapper || {};
  if (w.className || w.background) {
    const style = w.background ? ` style="background-color: ${esc(w.background)};"` : "";
    html = `<div${w.className ? ` class="${esc(w.className)}"` : ""}${style}>${html}</div>`;
  }
  return mark(html, node.id, opts);
}

export const renderTree = (root, opts = {}) => renderNode(root, opts);

/** The HTML to copy: the tree with no preview extras, one component per line group for readability. */
export function exportHtml(root) {
  return renderTree(root, { preview: false })
    .replace(/(<\/(?:article|header|ul|li|div)>)(?=<(?:article|header|ul|li|div|picture)\b)/g, "$1\n");
}

/** The page the preview iframes load: the site's styles around one container, as in the About section. */
export function buildDoc(bodyHtml, { stylesheets = [], baseHref = "https://www.melaleuca.com/", contained = true } = {}) {
  const links = stylesheets.map((h) => `<link rel="stylesheet" href="${esc(h)}">`).join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${esc(baseHref)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
${links}
<style id="pdp-selection"></style>
<style>html{overflow:hidden}body{margin:0;background:#fff}[data-pdp]{cursor:pointer}</style>
</head><body>${contained
    ? `<div class="w-full max-w-contain mx-auto"><div id="pdp-root">${bodyHtml}</div></div>`
    : `<div id="pdp-root">${bodyHtml}</div>`}</body></html>`;
}
