// The component builder runs in more than one mode. A mode is chosen by the page that loads it
// (<html data-builder="landing">); with nothing set it is the Product Detail Page builder.
//
//   pdp      the About this Product section of a product page: 1170px wide, Brand Themes apply.
//   landing  the top section of a category page, where a category banner goes: full width, built from the same components.
//
// Each mode keeps its own saved builds (a different storage prefix), so the two never see each other's work.

export const MODES = {
  pdp: {
    id: "pdp",
    storage: "pdp",
    kind: "pdp-build",
    contained: true,
    themes: true,
    newName: "New product page",
    sampleName: "Exceed Mints example",
    rootLabel: "Page content",
    rootHint: "The top of the build. Components sit directly in the About placeholder, as on the live pages, which already render at 1170px. Add a Width Control Container only if a page needs one.",
    loadSample: () => import("./sample.js"),
  },
  landing: {
    id: "landing",
    storage: "lp",
    kind: "landing-build",
    contained: false,
    themes: false,
    newName: "New landing page",
    sampleName: "Featured This Month example",
    rootLabel: "Landing page content",
    rootHint: "The top section of a category page, above the product cards. Components sit directly on the page at full width (a banner runs edge to edge); put blocks in a Width Control Container to hold them at 1170px.",
    loadSample: () => import("../landing-builder/sample.js"),
  },
};

/** The mode of the page this script is running in. */
export function currentMode(doc = typeof document === "undefined" ? null : document) {
  return MODES[doc?.documentElement?.dataset?.builder] || MODES.pdp;
}
