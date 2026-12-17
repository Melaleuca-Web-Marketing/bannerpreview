// Brand Themes: on the PDP item an author picks themes, and each theme is a Sitecore item
// (/sitecore/content/Shared/Data/Brand Themes/…) whose "Css Links" field holds a stylesheet link the page loads.
// Themes are not part of the long description's HTML; the builder only loads them into the preview and lists the ones
// to select on the PDP item. All off by default.

export const THEMES = [
  {
    id: "benefitListImgBg",
    name: "Benefit List Enhancement with IMG Background",
    href: "https://cdnsc1.melaleuca.com/na/documents/product-store/testapp.css",
    note: "For Benefit Lists with Preferred checked: 180×180 images on a #f7f7f7 rounded background, no item border.",
  },
  {
    id: "benefitListNoImgBg",
    name: "Benefit List Enhancement no IMG Background",
    href: "https://cdnsc1.melaleuca.com/na/css/detail-pages/benefitlist-enhancement-no-img-background-color.css",
    note: "Same sizing as the one above, with a transparent background and no image padding.",
  },
];

export const emptyThemes = () => ({ selected: [], custom: "" });

/** Fills in a themes value from storage or a file: only known theme ids, custom as text. */
export function normalizeThemes(t) {
  const known = new Set(THEMES.map((x) => x.id));
  return {
    selected: Array.isArray(t?.selected) ? t.selected.filter((id) => known.has(id)) : [],
    custom: typeof t?.custom === "string" ? t.custom : "",
  };
}

/** Stylesheet URLs for the preview, in the order the themes are listed (a later theme wins a tie). */
export function themeStylesheets(themes) {
  const t = normalizeThemes(themes);
  const chosen = THEMES.filter((x) => t.selected.includes(x.id)).map((x) => x.href);
  const custom = t.custom.split("\n").map((s) => s.trim()).map((s) => (s.match(/href=["']([^"']+)["']/) || [null, s])[1]).filter((s) => /^https?:\/\//i.test(s));
  return [...chosen, ...custom];
}

/** Names to select in the PDP item's Brand Theme field. */
export const themeNames = (themes) => THEMES.filter((x) => normalizeThemes(themes).selected.includes(x.id)).map((x) => x.name);
