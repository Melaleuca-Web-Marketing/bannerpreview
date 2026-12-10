// Control surface for AI agents driving the Variable Window Builder in a browser (e.g. Claude in Chrome on
// http://localhost:<port>/builders/var-window/index.html). Same idea as banner-preview/agent-api.js:
//
//   await contentBuilders.ready;
//   contentBuilders.describe();
//   await contentBuilders.load({ windows: [{ size: "-md", desktopImage, contentHtml }, ...] });
//   await contentBuilders.check();       // text-fit analysis at every viewport
//   contentBuilders.getMarkup();         // { markup, css } for the CMS

import { SIZES, POS_X, POS_Y, exportHtml, exportCss, pick, textOf, DEFAULT_CONTENT } from "./render.js";

const EXPANSIONS = ["off", "30", "50", "100"];
const fail = (msg) => { throw new Error(msg); };
const pairs = (list) => list.map(([value, label]) => ({ value, label }));
const uid = () => Math.random().toString(36).slice(2, 9);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checkUrl = (what, url) => { if (url && !/^(https?:\/\/|data:image\/)/i.test(url)) fail(`${what} must be an http(s) URL`); };

function oneOf(what, value, list) {
  if (value !== undefined && !list.some(([v]) => v === value)) fail(`${what} = "${value}" is not valid. Options: ${list.map(([v]) => JSON.stringify(v)).join(", ")}`);
}

export function installAgentApi(ctx) {
  const { S, P, activeLang } = ctx;
  const visible = () => S().devices.filter((d) => !S().hidden.includes(d.name));

  /** Resolves once every visible viewport has been rendered and analysed. */
  async function settled(timeoutMs = 25000) {
    const end = Date.now() + timeoutMs;
    await sleep(250); // the preview re-renders on a short debounce
    while (Date.now() < end) {
      if (visible().every((d) => ctx.results().has(d.name))) return;
      await sleep(100);
    }
    fail("Timed out waiting for the preview to finish rendering");
  }

  const api = {
    version: 1,
    tool: "variable-window",

    describe() {
      return {
        tool: "variable-window", name: "Variable Window Builder",
        load: "await contentBuilders.load({ name, lang, textExpansion, windows:[{ size, rounded, href, desktopImage, mobileImage, deskX, deskY, mobX, mobY, contentHtml, css }] })",
        options: {
          size: pairs(SIZES), deskX: pairs(POS_X), deskY: pairs(POS_Y), mobX: pairs(POS_X), mobY: pairs(POS_Y),
          textExpansion: EXPANSIONS, defaultViewports: S().devices,
        },
        windowFields: {
          contentHtml: "The window's content block: <div class=\"m-varWindow__content -left -top\" aria-hidden=\"true\">…</div>. A \"Window title\" placeholder is used when omitted.",
          css: "Declarations only (e.g. \"min-height: 300px;\"), applied to that window.",
          images: "desktopImage / mobileImage are http(s) URLs; mobile falls back to desktop. Missing images show a placeholder and export as IMAGE_URL_HERE.",
        },
        workflow: [
          "await contentBuilders.ready",
          "await contentBuilders.load({...})  // builds a new saved row named \"Agent: ...\"",
          "const r = await contentBuilders.check()  // r.ok / r.problems: text running past a window, row wider than viewport, missing images/copy",
          "fix and load() again until r.ok",
          "contentBuilders.getMarkup()  // { markup, css }",
          "optional: contentBuilders.showViewport(415) then screenshot with the browser tool",
        ],
      };
    },

    getState() {
      return {
        name: P().name, lang: activeLang(), langs: P().langs,
        windows: P().windows.map((w) => ({
          size: w.size, rounded: w.rounded, href: w.href, css: w.css,
          deskX: w.deskX, deskY: w.deskY, mobX: w.mobX, mobY: w.mobY,
          contentHtml: (w.content || {})[activeLang()],
        })),
        viewports: visible(), textExpansion: S().expansion,
      };
    },

    async load(spec = {}) {
      const list = spec.windows;
      if (!Array.isArray(list) || !list.length) fail("windows must be a non-empty array");
      if (list.length > 8) fail("At most 8 windows per row");
      if (spec.textExpansion !== undefined && !EXPANSIONS.includes(String(spec.textExpansion))) fail(`textExpansion must be one of ${EXPANSIONS.join(", ")}`);
      const lang = spec.lang || "EN-US";
      const windows = list.map((w, i) => {
        oneOf(`windows[${i}].size`, w.size, SIZES);
        for (const k of ["deskX", "mobX"]) oneOf(`windows[${i}].${k}`, w[k], POS_X);
        for (const k of ["deskY", "mobY"]) oneOf(`windows[${i}].${k}`, w[k], POS_Y);
        checkUrl(`windows[${i}].desktopImage`, w.desktopImage);
        checkUrl(`windows[${i}].mobileImage`, w.mobileImage);
        const img = {};
        if (w.desktopImage) img.desktop = { src: w.desktopImage, name: w.desktopImage };
        if (w.mobileImage) img.mobile = { src: w.mobileImage, name: w.mobileImage };
        return {
          id: uid(), size: w.size ?? "-md", rounded: !!w.rounded, href: w.href || "", css: w.css || "",
          deskX: w.deskX || "-left", deskY: w.deskY || "-middle", mobX: w.mobX || "-left", mobY: w.mobY || "-middle",
          content: { [lang]: w.contentHtml || DEFAULT_CONTENT },
          img: { [lang]: img },
        };
      });
      if (spec.textExpansion !== undefined) {
        S().expansion = String(spec.textExpansion);
        ctx.saveSettings(S());
        ctx.renderSettings();
      }
      ctx.addProject({ id: uid(), name: spec.name || "Agent: " + new Date().toLocaleString(), langs: [lang], windows, updated: Date.now() });
      await settled();
      return api.getState();
    },

    async setViewports(widths) {
      if (!Array.isArray(widths) || !widths.length || widths.some((w) => !Number.isInteger(w) || w < 280 || w > 2000)) fail("widths must be an array of integers between 280 and 2000");
      S().devices = widths.map((w) => ({ name: `${w}px`, width: w }));
      S().hidden = [];
      ctx.saveSettings(S());
      ctx.renderChips();
      ctx.renderPreview();
      await settled();
      return visible();
    },

    showViewport(width) {
      const f = [...document.querySelectorAll("#tiles iframe")].find((x) => Number(x.width) === width);
      if (!f) fail(`No ${width}px viewport. Open: ${visible().map((d) => d.width).join(", ")}`);
      f.closest(".tile").scrollIntoView({ block: "start" });
      return { width };
    },

    /** Text-fit analysis at every visible viewport plus completeness checks (images, copy, content wrapper). */
    async check() {
      await settled();
      const problems = [];
      const viewports = visible().map((d) => {
        const r = ctx.results().get(d.name) || { issues: [], info: [] };
        for (const message of r.issues) problems.push({ level: "error", viewport: d.name, width: d.width, message });
        return { viewport: d.name, width: d.width, windowSizes: r.info, issues: r.issues };
      });
      const lang = activeLang();
      P().windows.forEach((w, i) => {
        const t = pick(w, lang, P().langs);
        if (!t.desktop) problems.push({ level: "warn", message: `Window ${i + 1} has no desktop image` });
        if (!textOf(t.content)) problems.push({ level: "warn", message: `Window ${i + 1} has no copy` });
        if (!/m-varWindow__content/.test(t.content)) problems.push({ level: "error", message: `Window ${i + 1}: the content block has no m-varWindow__content wrapper` });
      });
      return { ok: !problems.some((p) => p.level === "error"), problems, viewports };
    },

    /** The articles to paste into the CMS, and the per-window CSS. */
    getMarkup({ lang } = {}) {
      const code = lang || activeLang();
      if (!P().langs.includes(code)) fail(`No language ${code}. Have: ${P().langs.join(", ")}`);
      const markup = exportHtml(P(), code);
      const css = exportCss(P());
      const notes = [];
      if (/IMAGE_URL_HERE/.test(markup)) notes.push("Some images are not set; replace IMAGE_URL_HERE with the published URLs.");
      return { lang: code, markup, ...(css ? { css } : {}), notes };
    },
  };

  window.contentBuilders = Object.assign(window.contentBuilders || {}, api);
  return api;
}
