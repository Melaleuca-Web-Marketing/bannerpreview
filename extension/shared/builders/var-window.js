// Builds the preview document for a row of variable windows. The markup mirrors production
// (checked against www.melaleuca.com): ARTICLE.m-varWindow > A.m-varWindow__anchor > two background
// image divs (-mobile / -desktop) + the content block, inside the same width-control / section / flex-row
// wrappers, so the live app.css sizes and places everything exactly as it does on the site.
//
// The builder generates everything except the content block (DIV.m-varWindow__content): that's the HTML
// the user edits, per language, so the copy, alignment and text classes are fully under their control.

import { template, textNodes } from "./dom.js";

export const SIZES = [
  ["", "Small (270px)"],
  ["-md", "Medium (370px)"],
  ["-lg", "Large (570px)"],
];
export const POS_X = [["-left", "Left"], ["-center", "Center"], ["-right", "Right"]];
export const POS_Y = [["-top", "Top"], ["-middle", "Middle"], ["-bottom", "Bottom"]];
export const SIZE_PX = { "": 270, "-md": 370, "-lg": 570 };

export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cssUrl = (u) => String(u).replace(/'/g, "%27").replace(/"/g, "%22").replace(/[\r\n]/g, "");

// A starting block for a new window.
export const DEFAULT_CONTENT = `<div class="m-varWindow__content -left -top" aria-hidden="true">
  <div class="pt-3 md:pt-5 leading-initial"><h2 class="text-xl font-bold">Window title</h2><p class="text-sm mt-6">Shop Now ❯</p></div>
</div>`;

// Lengthens copy to test how it behaves in longer languages: each word grows by `pct`%.
export function expand(text, pct) {
  const p = Number(pct);
  if (!p) return text;
  return String(text).replace(/[\p{L}\p{N}]+/gu, (w) => w + w.slice(-Math.max(1, Math.round(w.length * p / 100))));
}

// Same, applied to the text of a block of HTML (tags and attributes are left alone).
export function expandHtml(html, pct) {
  if (!Number(pct)) return html;
  const tpl = template(html);
  for (const n of textNodes(tpl.content)) n.nodeValue = expand(n.nodeValue, pct);
  return tpl.innerHTML;
}

// Plain text of a block of HTML (for the link's aria-label and the "no copy" check).
export function textOf(html) {
  const parts = [];
  for (const n of textNodes(template(html || "").content)) if (n.nodeValue.trim()) parts.push(n.nodeValue.trim());
  return parts.join(" ").replace(/\s+/g, " ");
}

// An obvious stand-in so an empty window is never mistaken for a broken image.
export function placeholder(label, w = 740, h = 340) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="24" fill="#8f98a8"/></pattern></defs><rect width="100%" height="100%" fill="#9aa3b2"/><rect width="100%" height="100%" fill="url(#p)"/><text x="50%" y="${h - 24}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" fill="#eef1f5">${esc(label)}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// The content block and images for one window in one language. Anything blank falls back to the first language.
export function pick(w, lang, langs) {
  const ref = langs[0];
  const own = (w.content && w.content[lang]) || "";
  const content = own.trim() ? own : (w.content && w.content[ref]) || DEFAULT_CONTENT;
  const i = (w.img && w.img[lang]) || {};
  const r = (w.img && w.img[ref]) || {};
  return {
    content,
    ownContent: !!own.trim(),
    desktop: i.desktop || r.desktop || null,
    mobile: i.mobile || i.desktop || r.mobile || r.desktop || null,
    ownDesktop: !!i.desktop, ownMobile: !!i.mobile,
  };
}

// opts.preview: real placeholders for empty images + data-vw hook; otherwise export-ready markup.
export function articleHtml(w, lang, langs, opts = {}) {
  const t = pick(w, lang, langs);
  const url = (img, label) => {
    if (opts.preview) return cssUrl(img?.src || placeholder(label));
    return img && /^https?:/i.test(img.src) ? cssUrl(img.src) : "IMAGE_URL_HERE";
  };
  const content = opts.preview ? expandHtml(t.content, opts.expansion) : t.content;
  const size = w.size ? ` ${w.size}` : "";
  const rounded = w.rounded ? " -rounded" : "";
  const hook = opts.preview ? ` data-vw="${esc(w.id)}"` : "";
  return `<article class="m-varWindow${size}${rounded}"${hook}>
  <a href="${esc(w.href || "#")}" class="m-varWindow__anchor" aria-label="${esc(textOf(t.content))}">
    <div class="m-varWindow__image -mobile ${w.mobX} ${w.mobY}" style="background-image: url('${url(t.mobile, "Mobile image")}');"></div>
    <div class="m-varWindow__image -desktop ${w.deskX} ${w.deskY}" style="background-image: url('${url(t.desktop, "Desktop image")}');"></div>
    ${content.trim()}
  </a>
</article>`;
}

// The CSS typed for a window applies to its <article> (and, nested, to its parts).
export const windowCss = (w) => (w.css && w.css.trim() ? `[data-vw="${w.id}"] {\n${w.css}\n}` : "");

// The row exactly as production nests it.
export function rowHtml(project, lang, opts = {}) {
  const items = project.windows.map((w) => articleHtml(w, lang, project.langs, { ...opts, preview: true })).join("\n");
  return `<div class="mb-10 lg:mb-20">
<div class="o-widthControl mx-auto w-full max-w-full md:max-w-contain">
<section class="max-w-contain mx-auto to-lg:px-10">
<div class="flex flex-wrap flex-col justify-center items-center relative lg:flex-row lg:flex-no-wrap">
${items}
</div>
</section>
</div>
</div>`;
}

export function buildDoc(project, lang, settings) {
  const links = settings.stylesheets.map((u) => `<link rel="stylesheet" href="${esc(u)}">`).join("\n");
  const winCss = project.windows.map(windowCss).filter(Boolean).join("\n");
  const outline = settings.outlines ? ".m-varWindow{outline:1px dashed rgba(236,72,153,.9);outline-offset:-1px}" : "";
  return `<!doctype html><html lang="${esc((lang || "en").slice(0, 2).toLowerCase())}"><head><meta charset="utf-8">
<base href="${esc(settings.baseHref)}">
${links}
<style>html,body{margin:0;background:#fff}body{padding:24px 0}${outline}
${winCss}</style>
</head><body><main class="relative">${rowHtml(project, lang, { expansion: settings.expansion })}</main></body></html>`;
}

// Markup to paste back into the CMS: real image URLs are kept, uploaded files get a marker to replace.
export function exportHtml(project, lang) {
  return project.windows.map((w) => articleHtml(w, lang, project.langs)).join("\n");
}

// The per-window CSS, targeted at each window by position so it can be pasted into the CMS / Optimizely.
export function exportCss(project) {
  return project.windows
    .map((w, i) => (w.css && w.css.trim() ? `/* window ${i + 1} */\n.m-varWindow:nth-child(${i + 1}) {\n${w.css.trim()}\n}` : ""))
    .filter(Boolean).join("\n\n");
}
