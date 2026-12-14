// Turning banners found on a live melaleuca.com page (the output of extract.js) into builder items.
// Shared by the page's "Import…" flow, the bookmarklet receiver and the agent API.

import { LAYOUT_OPTIONS } from "./render.js";

const SITE_ORIGIN = /^https:\/\/([a-z0-9-]+\.)*melaleuca\.(com|net)$/i;
/** Pages allowed to send banners to the builder (the bookmarklet runs on the live site). */
export const isSiteOrigin = (origin) => SITE_ORIGIN.test(String(origin || ""));

/** Which tool a found banner belongs to: "banner" | "mixin" | "hero". */
export const toolOfBanner = (b) => ({ mixin: "mixin", hero: "hero" }[b.template] || "banner");

/** Layout options from the classes on the live banner and its copy row. */
export function layoutFromClasses(bannerClasses, rowClasses, toolId) {
  const bc = (bannerClasses || "").split(/\s+/), rc = (rowClasses || "").split(/\s+/);
  const known = new Set(Object.values(LAYOUT_OPTIONS).flat().map(([v]) => v).filter(Boolean));
  const pick = (list, opts) => list.find((c) => opts.some(([v]) => v && v === c));
  return {
    height: pick(bc, LAYOUT_OPTIONS.height) || (toolId === "hero" ? "-h-lg" : "-h-sm"),
    width: pick(rc, LAYOUT_OPTIONS.width) || "", // no -w-* class on the page means none
    align: pick(rc, LAYOUT_OPTIONS.align) || "-left",
    valign: pick(rc, LAYOUT_OPTIONS.valign) || "",
    extra: rc.filter((c) => c && c !== "m-fwBanner__row" && c !== "-columns" && !known.has(c)).join(" "),
  };
}

/** A new (unsaved) builder item from one found banner. newProject: store.newProject. */
export function projectFromBanner(newProject, toolId, b, noun = "banner") {
  const p = newProject((b.label || "").slice(0, 50) || `Imported ${noun}`);
  const code = b.lang || "en-US";
  if (toolId !== "mixin") p.layout = layoutFromClasses(b.bannerClasses, b.rowClasses, toolId);
  if (b.cta) {
    // Keeps the button's exact markup from Optimizely (read-only in the panel; it can be removed, not added to).
    const { color, href, classes, style, wrapClasses, wrapStyle } = b.cta;
    p.cta = { color: color || "bg-green", href: href || "", classes, style, wrapClasses, wrapStyle };
  }
  p.langs = [{ code, html: b.html, cta: b.cta ? b.cta.text : "" }];
  p.activeLang = code;
  for (const [slot, url] of Object.entries(b.images || {})) if (url) p.images[slot] = { url };
  return p;
}

// ---- data arriving from outside the page (bookmarklet) ----------------------------------
const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const imageUrl = (v) => (typeof v === "string" && v.length <= 4096 && /^(https?:\/\/|data:image\/)/i.test(v) ? v : "");

/** Keeps only the fields the importer uses, with types and sizes checked. Drops anything malformed. */
export function sanitizeBanners(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const b of list.slice(0, 60)) {
    if (!b || typeof b !== "object" || !["category", "hero", "mixin"].includes(b.template) || typeof b.html !== "string" || !b.html.trim()) continue;
    const item = {
      template: b.template, html: b.html.slice(0, 300000), label: str(b.label, 120), url: str(b.url, 2048),
      lang: /^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})?$/.test(b.lang || "") ? b.lang : "",
      bannerClasses: str(b.bannerClasses, 500), rowClasses: str(b.rowClasses, 500), images: {},
    };
    for (const slot of ["desktop", "medium", "small"]) item.images[slot] = imageUrl(b.images && b.images[slot]);
    if (b.cta && typeof b.cta === "object") {
      item.cta = {
        text: str(b.cta.text, 200), color: /^bg-[\w-]+$/.test(b.cta.color || "") ? b.cta.color : "bg-green", href: str(b.cta.href, 2048),
        classes: str(b.cta.classes, 500), style: str(b.cta.style, 1000), wrapClasses: str(b.cta.wrapClasses, 500), wrapStyle: str(b.cta.wrapStyle, 1000),
      };
    }
    out.push(item);
  }
  return out;
}

// ---- the bookmarklet -------------------------------------------------------------------------
/** The stylesheet text a page may send (used only to build the class list, never applied to the page). */
export function sanitizeCss(css) {
  const text = css && typeof css === "object" ? css.text : "";
  return typeof text === "string" && text.length > 1000 && text.length < 20e6 && text.includes("{") ? text : "";
}

/**
 * A javascript: URL that, run on a melaleuca.com page, reads the banners on it plus the site's stylesheet and sends them to
 * the builder page at builderUrl (opening it if needed). extractorSource is the text of extract.js.
 */
export function bookmarkletHref(builderUrl, extractorSource) {
  const extractor = extractorSource.replace(/^\s*export\s+/m, "");
  const code = `(() => {
${extractor}
const BUILDER = ${JSON.stringify(builderUrl)};
const banners = extractBanners();
const win = window.open(BUILDER, "ctt-builder");
if (!win) { alert("Your browser blocked the Builder window. Allow pop-ups for this site, then click again."); return; }
const origin = new URL(BUILDER).origin;
const id = String(Date.now());
const cssUrl = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).find((h) => h.includes("/productstore/css/app.css"));
const gotCss = cssUrl ? fetch(cssUrl, { credentials: "same-origin" }).then((r) => (r.ok ? r.text() : "")).catch(() => "") : Promise.resolve("");
gotCss.then((text) => {
  if (!banners.length && !text) { alert("No banners, hero slides or mix-in ads found on this page."); win.close(); return; }
  const payload = { type: "ctt-import", id, banners, css: text ? { url: cssUrl, text } : null };
  let ready = false, tries = 0, sent = false;
  window.addEventListener("message", (e) => { if (e.origin === origin && e.data && e.data.type === "ctt-ack" && e.data.id === id) ready = true; });
  const timer = setInterval(() => {
    if (sent || ++tries > 100) { clearInterval(timer); if (!sent) alert("The Builder didn't respond. Is the builder server running?"); return; }
    if (ready) { sent = true; win.postMessage(payload, origin); return; }
    win.postMessage({ type: "ctt-ping", id }, origin);
  }, 300);
});
})();`;
  return "javascript:" + encodeURIComponent(code);
}
