// A programmatic control surface for AI agents driving this page in a browser (e.g. Claude in Chrome calling
// javascript_tool on http://localhost:<port>/builders/banner-preview/index.html). Clicking through the editor is
// fragile; these calls drive the same code paths the UI does, so what the agent builds is exactly what a person
// sees in the page.
//
//   await contentBuilders.ready;                       // page finished starting up
//   contentBuilders.describe();                        // options, valid values, workflow
//   await contentBuilders.load({ copyHtml, layout, images, cta });
//   await contentBuilders.check();                     // real layout analysis at every viewport
//   contentBuilders.getMarkup();                       // paste-ready HTML for the CMS
//
// Screenshots: use the browser tool's own screenshot; showViewport(width) scrolls that viewport into view.

import { buildMarkup, LAYOUT_OPTIONS, CTA_COLORS, BUILTIN_TEMPLATES, rulesFor } from "./render.js";
import { lint } from "./lint.js";
import { extractBanners } from "./extract.js";
import { projectFromBanner, sanitizeBanners, toolOfBanner } from "./import-data.js";
import { DEFAULT_DEVICES } from "../shared/builders/defaults.js";

const SLOTS = ["desktop", "medium", "small"];
const EXPANSIONS = ["off", "smart", "15", "30", "50", "100"];
const MISSING = "IMAGE_URL_HERE";

const fail = (msg) => { throw new Error(msg); };
const pairs = (list) => list.map(([value, label]) => ({ value, label }));

/** Throws a readable error when a layout value isn't one the site's CSS defines. */
function checkLayout(layout) {
  for (const [key, value] of Object.entries(layout || {})) {
    if (key === "extra") continue;
    if (!LAYOUT_OPTIONS[key]) fail(`Unknown layout field "${key}". Use: ${Object.keys(LAYOUT_OPTIONS).join(", ")}, extra`);
    if (!LAYOUT_OPTIONS[key].some(([v]) => v === value)) {
      fail(`layout.${key} = "${value}" is not valid. Options: ${LAYOUT_OPTIONS[key].map(([v]) => JSON.stringify(v)).join(", ")}`);
    }
  }
}

const checkUrl = (slot, url) => { if (!/^(https?:\/\/|data:image\/)/i.test(url || "")) fail(`images.${slot} must be an http(s) URL`); };

/**
 * ctx: the page's internals (see app.js). Returns the API object; also assigned to window.contentBuilders.
 */
export function installAgentApi(ctx) {
  const { TOOL, store } = ctx;
  const tiles = () => ctx.tiles().filter((t) => !t.sweep);
  const ready = async () => { await Promise.all(ctx.tiles().map((t) => t.loading)); };

  const api = {
    version: 1,
    tool: TOOL.id,

    describe() {
      return {
        tool: TOOL.id, name: TOOL.name, template: TOOL.template,
        load: "await contentBuilders.load({ copyHtml, layout:{height,width,align,valign,extra}, images:{desktop,medium,small}, cta:{text,href,color} /* hero */, lang, translations:[{lang,copyHtml,ctaText}], neighbors /* mix-in */, textExpansion, name })",
        options: {
          layout: Object.fromEntries(Object.entries(LAYOUT_OPTIONS).map(([k, v]) => [k, pairs(v)])),
          ctaColors: pairs(CTA_COLORS),
          textExpansion: EXPANSIONS,
          imageSlots: rulesFor(TOOL.template === "mixin" ? "mixin" : "category"),
          defaultViewports: DEFAULT_DEVICES,
        },
        workflow: [
          "await contentBuilders.ready",
          "await contentBuilders.load({...})  // builds it in a new saved item named \"Agent: ...\"",
          "const r = await contentBuilders.check()  // r.ok / r.problems: clipped text, banner grew, image failed, etc.",
          "fix copyHtml / layout and load() again until r.ok",
          "contentBuilders.getMarkup()  // paste-ready HTML",
          "optional: contentBuilders.showViewport(415) then take a screenshot with the browser tool",
          "FROM A LIVE PAGE: in a melaleuca.com tab run contentBuilders.extractorSource() (from this page) as JavaScript -> banners[]; then here: await contentBuilders.importExtracted(banners[0])",
        ],
        notes: [
          "Missing images show a striped placeholder; getMarkup() writes IMAGE_URL_HERE for them.",
          "textExpansion only stress-tests the preview; getMarkup() is never expanded.",
          "load() never overwrites your saved items; it creates a new one.",
        ],
      };
    },

    /**
     * JavaScript to run on a LIVE melaleuca.com page (javascript_tool in that tab). It returns the banners found there:
     * [{ template, html, cta, images, bannerClasses, rowClasses, label, lang, url }]. Give one to importExtracted() on this page.
     */
    extractorSource() { return `(${extractBanners.toString()})()`; },

    /**
     * Creates a new saved item from a banner found on a live page (one element of the extractor's result), with its copy,
     * images, layout classes and button. It must be this tool's kind: category banners here, hero slides at ?tool=hero, mix-in ads at ?tool=mixin.
     */
    async importExtracted(banner, { index = 0 } = {}) {
      const found = sanitizeBanners(Array.isArray(banner) ? banner : [banner]);
      const b = found[index] || fail("Nothing importable in that value. Pass one element of the array the extractor returned.");
      if (toolOfBanner(b) !== TOOL.id) {
        const page = { banner: "banner-preview/index.html", hero: "banner-preview/index.html?tool=hero", mixin: "banner-preview/index.html?tool=mixin" }[toolOfBanner(b)];
        fail(`That is a ${toolOfBanner(b)} (not a ${TOOL.id}). Open ${page} and import it there.`);
      }
      const p = projectFromBanner(store.newProject, TOOL.id, b, TOOL.noun);
      await store.saveProject(p);
      await ctx.openProject(p);
      await ready();
      return api.getState();
    },

    /** Current state of the open item. */
    getState() {
      const P = ctx.P();
      return {
        tool: TOOL.id, name: P.name, template: P.template, activeLang: P.activeLang,
        langs: P.langs.map((l) => ({ code: l.code, copyHtml: l.html, ctaText: l.cta })),
        layout: P.layout, cta: P.cta, neighbors: P.mixin.neighbors,
        images: Object.fromEntries(SLOTS.filter((s) => P.images[s]).map((s) => [s, P.images[s].url || "(uploaded file)"])),
        viewports: ctx.S().devices, textExpansion: ctx.S().expansion,
      };
    },

    /** Builds a new item from the spec, loads it in every viewport and waits until checked. */
    async load(spec = {}) {
      if (!spec.copyHtml || !String(spec.copyHtml).trim()) fail("copyHtml is required");
      checkLayout(spec.layout);
      for (const [slot, url] of Object.entries(spec.images || {})) {
        if (!SLOTS.includes(slot)) fail(`Unknown image slot "${slot}". Use: ${SLOTS.join(", ")}`);
        checkUrl(slot, url);
      }
      if (spec.textExpansion !== undefined && !EXPANSIONS.includes(String(spec.textExpansion))) fail(`textExpansion must be one of ${EXPANSIONS.join(", ")}`);
      if (spec.cta && spec.cta.color && !CTA_COLORS.some(([v]) => v === spec.cta.color)) fail(`cta.color must be one of ${CTA_COLORS.map(([v]) => v).join(", ")}`);

      const p = store.newProject(spec.name || "Agent: " + new Date().toLocaleString());
      const lang = spec.lang || p.langs[0].code;
      p.langs = [{ code: lang, html: String(spec.copyHtml), cta: (spec.cta && spec.cta.text) || p.langs[0].cta }];
      for (const t of spec.translations || []) {
        if (!t.lang || !t.copyHtml) fail("each translation needs lang and copyHtml");
        p.langs.push({ code: t.lang, html: String(t.copyHtml), cta: t.ctaText || p.langs[0].cta });
      }
      p.activeLang = lang;
      p.layout = { ...p.layout, ...(spec.layout || {}) };
      for (const [slot, url] of Object.entries(spec.images || {})) p.images[slot] = { url };
      // Slots left out fall back to the desktop image (as getMarkup() does), so the preview matches the markup.
      if (p.images.desktop) for (const s of SLOTS) p.images[s] ||= { ...p.images.desktop };
      p.cta = { ...p.cta, color: (spec.cta && spec.cta.color) || p.cta.color, href: (spec.cta && spec.cta.href) || "" };
      if (spec.neighbors !== undefined) p.mixin.neighbors = !!spec.neighbors;

      if (spec.textExpansion !== undefined) {
        ctx.S().expansion = String(spec.textExpansion);
        await store.saveSettings(ctx.S());
        ctx.applySettingsToUI();
      }
      await store.saveProject(p);
      await ctx.openProject(p);
      await ready();
      return api.getState();
    },

    /** Which viewports (px widths) the preview shows, e.g. [1210, 768, 415]. */
    async setViewports(widths) {
      if (!Array.isArray(widths) || !widths.length || widths.some((w) => !Number.isInteger(w) || w < 280 || w > 2000)) fail("widths must be an array of integers between 280 and 2000");
      const S = ctx.S();
      S.devices = widths.map((w) => ({ name: (DEFAULT_DEVICES.find((d) => d.width === w) || {}).name || `${w}px`, width: w }));
      S.view = "viewports";
      await store.saveSettings(S);
      ctx.applySettingsToUI();
      ctx.rebuildTiles(true);
      await ready();
      return S.devices;
    },

    /** Scrolls a viewport (by width) into view so the browser tool's screenshot shows it. */
    showViewport(width) {
      const t = tiles().find((x) => x.width === width) || fail(`No ${width}px viewport. Open: ${tiles().map((x) => x.width).join(", ")}`);
      t.el.scrollIntoView({ block: "start" });
      return { width: t.width, name: t.name };
    },

    /**
     * Runs the real layout analysis at every viewport. { allLanguages: true } also checks each translation.
     * Returns { ok, problems: [{lang, viewport, width, level, message}], viewports: [...], lint: [...] }.
     */
    async check({ allLanguages = false } = {}) {
      await ready();
      const P = ctx.P();
      const rows = tiles();
      const codes = allLanguages ? P.langs.map((l) => l.code) : [P.activeLang];
      const viewports = [];
      const problems = [];
      try {
        for (const code of codes) {
          for (const t of rows) t.lang = code;
          await Promise.all(rows.map((t) => ctx.refreshTile(t)));
          for (const t of rows) {
            const r = t.result;
            const issues = (r ? r.issues : []).map((i) => ({ level: i.level, message: i.msg }));
            viewports.push({ lang: code, viewport: t.name, width: t.width, imageSlot: r && r.slot, bannerWidth: r && r.bannerW, bannerHeight: r && r.bannerH, setHeight: r && r.minH || undefined, issues });
            for (const i of issues) problems.push({ lang: code, viewport: t.name, width: t.width, ...i });
          }
        }
      } finally {
        for (const t of rows) t.lang = P.activeLang;
        await ctx.refreshAll();
      }
      const lintResults = api.lint();
      return { ok: !problems.some((p) => p.level === "error") && !lintResults.some((w) => w.level === "error"), problems, viewports, lint: lintResults };
    },

    /** Static checks on the copy: unclosed tags, missing alt text, http:// images, untranslated copy. */
    lint() {
      const P = ctx.P();
      const first = P.langs[0];
      return P.langs.flatMap((l, i) => lint(l.html, { lang: l.code, isSource: i === 0, source: first.html })
        .map((w) => ({ lang: l.code, level: w.level, message: w.msg })));
    },

    /** The banner / ad / slide element as it goes into the CMS (never text-expanded). */
    getMarkup({ lang } = {}) {
      const P = ctx.P();
      const code = lang || P.activeLang;
      const l = P.langs.find((x) => x.code === code) || fail(`No language ${code}. Have: ${P.langs.map((x) => x.code).join(", ")}`);
      if (ctx.isFull(l.html)) return { lang: code, markup: l.html.trim(), note: "The pasted HTML is already a whole " + TOOL.noun + "." };
      if (!BUILTIN_TEMPLATES.some((t) => t.id === P.template)) fail("This item uses a custom template; getMarkup only supports the built-in ones.");
      const own = (slot) => P.images[slot] && P.images[slot].url;
      const images = {};
      const notes = [];
      for (const slot of SLOTS) {
        images[slot] = own(slot) || own("desktop") || MISSING;
        if (P.images[slot] && !P.images[slot].url) notes.push(`The ${slot} image is an uploaded file, so its URL is IMAGE_URL_HERE until it's published.`);
      }
      const markup = buildMarkup({ template: P.template, layout: P.layout, cta: { ...P.cta, text: l.cta || "" }, images, content: l.html });
      if (Object.values(images).includes(MISSING)) notes.push("Some images are not set; replace IMAGE_URL_HERE with the published URLs.");
      return { lang: code, markup, notes };
    },
  };

  window.contentBuilders = Object.assign(window.contentBuilders || {}, api);
  return api;
}
