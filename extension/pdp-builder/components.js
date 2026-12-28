// The Product Detail Page components the builder knows about, modelled on how they are set up in Sitecore
// (see docs/PDP-COMPONENTS.md). This file is data only: no DOM, so tests and the renderer can use it directly.
//
// A component has:
//   fields  - the datasource content (what an author types into the item)
//   params  - the rendering parameters (options, mostly checkboxes and droplinks)
//   slots   - placeholders that hold child components, each with the types it allows
// `renders: false` on a param means we store the value but the preview does not use it yet.

export const SLOT_KEYS = {
  widthControl: "width-control-container-items",
  // The page root's slot has the same key, so builds saved before the root became optional-container keep their children.
  page: "width-control-container-items",
  cbLeft: "contentblock-left",
  cbRight: "contentblock-right",
  benefit: "benefit-item",
};

const GRID_OPTIONS = ["50-50", "40-60", "60-40", "30-70", "70-30"];

// Class names for the Full Width Banner's layout options, the same ones the category banner builder uses.
export const BANNER_HEIGHTS = { "Small (192px)": "-h-sm", "Small-medium (220px)": "-h-sm-md", "Medium (272px)": "-h-md", "Large (380px)": "-h-lg" };
export const BANNER_WIDTHS = { None: "", XS: "-w-xs", SM: "-w-sm", MD: "-w-md", LG: "-w-lg", XL: "-w-xl" };
export const BANNER_HALIGN = { Left: "-left", Center: "-center", Right: "-right" };
export const BANNER_VALIGN = { Default: "", Top: "-top", Middle: "-middle", Bottom: "-bottom" };

export const COMPONENTS = {
  page: {
    label: "Page content",
    icon: "▤",
    hint: "The top of the build. Components sit directly in the About placeholder, as on the live pages, which already render at 1170px. Add a Width Control Container only if a page needs one.",
    fields: [],
    params: [],
    slots: [{ key: SLOT_KEYS.page, label: "Content", allow: ["richtext", "cb1", "benefits", "fullWidthBanner", "widthControl"] }],
  },

  widthControl: {
    label: "Width Control Container",
    icon: "↔",
    hint: "Caps the content at 1170px and centers it. Holds other components. Optional: the About section is already 1170px wide.",
    fields: [],
    params: [
      { key: "containOnDesktop", label: "Contain on desktop", type: "checkbox", default: true, note: "md:max-w-contain (inferred)" },
      { key: "containOnMobile", label: "Contain on mobile", type: "checkbox", default: false, note: "max-w-contain (inferred)" },
      { key: "removePadding", label: "Remove padding", type: "checkbox", default: false, renders: false },
      { key: "widthClassOverride", label: "Width class override", type: "text", default: "", note: "Classes added to the container" },
    ],
    slots: [{ key: SLOT_KEYS.widthControl, label: "Content", allow: ["richtext", "cb1", "benefits", "fullWidthBanner"] }],
  },

  richtext: {
    label: "RichText",
    icon: "¶",
    hint: "A block of rich text. Write the HTML, including any Tailwind classes.",
    fields: [{ key: "description", label: "Description", type: "html", default: "<p>Text goes here.</p>" }],
    params: [{ key: "hideInMobileApp", label: "Hide in mobile app", type: "checkbox", default: false, renders: false }],
    slots: [],
  },

  cb1: {
    label: "CB1 (ContentBlock1)",
    icon: "◧",
    hint: "Two columns. Each column takes a Content Block RTE, Image or Video.",
    fields: [],
    params: [
      { key: "wrapperBackground", label: "Wrapper background", type: "text", default: "", note: "WrapperBackground; set inline on the block's background layer, e.g. rgb(226, 227, 229)" },
      { key: "layoutGrid", label: "Layout grid", type: "select", options: GRID_OPTIONS, default: "50-50", note: "50-50 renders -w5050 (inferred for the others)" },
      { key: "mobileSwap", label: "Mobile swap", type: "checkbox", default: false, note: "-mobileSwap: image above text on mobile" },
      { key: "mobileContain", label: "Mobile contain", type: "checkbox", default: false, renders: false },
      { key: "removeDefaultPadding", label: "Remove default padding", type: "checkbox", default: false, note: "-removeHorizontalPadding (inferred)" },
      { key: "removeVerticalPadding", label: "Remove vertical padding", type: "checkbox", default: false, note: "py-0 (inferred)" },
      { key: "noMobileImage", label: "No mobile image", type: "checkbox", default: false, note: "Hides the image below md" },
      { key: "leftFullWidth", label: "Left full width", type: "checkbox", default: false, renders: false },
      { key: "rightFullWidth", label: "Right full width", type: "checkbox", default: false, renders: false },
      { key: "removeMaxWidth", label: "Remove max width", type: "checkbox", default: false, renders: false },
    ],
    slots: [
      { key: SLOT_KEYS.cbLeft, label: "Left column", allow: ["cbRte", "cbImage", "cbVideo"] },
      { key: SLOT_KEYS.cbRight, label: "Right column", allow: ["cbRte", "cbImage", "cbVideo"] },
    ],
  },

  cbRte: {
    label: "Content Block RTE",
    icon: "¶",
    hint: "Text for a CB1 column.",
    fields: [{ key: "description", label: "Description", type: "html", default: '<div class="text-left text-base md:text-lg px-10 md:p-30"><h2 class="text-2xl-2 md:text-4xl-2 font-bold pb-10">Heading</h2><p>Text goes here.</p></div>' }],
    params: [],
    slots: [],
  },

  cbImage: {
    label: "Content Block Image",
    icon: "▣",
    hint: "Image for a CB1 column. Shows as the background from md up and as a picture on mobile.",
    fields: [
      { key: "image", label: "Image (desktop)", type: "url", default: "" },
      { key: "tabletImage", label: "Tablet image", type: "url", default: "" },
      { key: "mobileImage", label: "Mobile image", type: "url", default: "" },
      { key: "alt", label: "Alt text", type: "text", default: "" },
    ],
    params: [
      { key: "noDesktopImage", label: "No desktop image", type: "checkbox", default: false, note: "Preview setting: no background; the picture shows at every width. Not the Sitecore parameter of the same name, which hides the picture at md and up" },
      { key: "useHiddenInsteadOfOpacity", label: "Use hidden instead of opacity", type: "checkbox", default: false, note: "md:hidden instead of md:opacity-0. In Sitecore a background-mode hero needs this AND No Desktop Image ticked; a picture-mode image takes neither" },
    ],
    slots: [],
  },

  cbVideo: {
    label: "Content Block Video",
    icon: "▶",
    hint: "Not modelled yet: the preview shows a placeholder.",
    fields: [],
    params: [],
    slots: [],
  },

  fullWidthBanner: {
    label: "Full Width Banner",
    icon: "▭",
    hint: "The same banner component as the category pages (StaticFullWidthBanner), with options suited to a PDP.",
    fields: [
      { key: "image", label: "Desktop image", type: "url", default: "" },
      { key: "tabletImage", label: "Tablet image", type: "url", default: "", note: "Falls back to the desktop image" },
      { key: "mobileImage", label: "Mobile image", type: "url", default: "", note: "Shown below 576px" },
      { key: "alt", label: "Alt text", type: "text", default: "" },
      { key: "backgroundColor", label: "Background color", type: "text", default: "", note: "Shows behind the text, e.g. under the image when the banner stacks on mobile" },
      { key: "body", label: "Body", type: "html", default: '<div class="text-center"><h2 class="font-light text-2xl md:text-3xl pb-5">Headline <span class="font-bold">goes here</span></h2><p class="text-base">Call to action ❯</p></div>' },
      { key: "link", label: "Link", type: "text", default: "", note: "Left empty it comes out as #" },
    ],
    params: [
      { key: "blockHeight", label: "Block height", type: "select", options: Object.keys(BANNER_HEIGHTS), default: "Small (192px)", note: "Droplink values not read from Sitecore" },
      { key: "size", label: "Content size", type: "select", options: Object.keys(BANNER_WIDTHS), default: "SM" },
      { key: "horizontalAlignment", label: "Horizontal alignment", type: "select", options: Object.keys(BANNER_HALIGN), default: "Left" },
      { key: "verticalAlignment", label: "Vertical alignment", type: "select", options: Object.keys(BANNER_VALIGN), default: "Middle" },
      { key: "mobileStack", label: "Mobile stack", type: "checkbox", default: false, note: "-stackMobile: text under the image on mobile" },
      { key: "rowClasses", label: "Text row classes", type: "text", default: "", note: "Padding and margin options; e.g. pt-24" },
      { key: "bannerType", label: "Banner type", type: "select", options: ["Default", "Image Grid", "Video Modal"], default: "Default", renders: false },
      { key: "disableGaTagging", label: "Disable GA tagging", type: "checkbox", default: false, renders: false },
    ],
    slots: [],
  },

  benefits: {
    label: "Benefit List Container",
    icon: "☰",
    hint: "A list of Benefit Items with an optional title and intro.",
    fields: [{ key: "formattedTitle", label: "Formatted title", type: "html", default: "" }],
    params: [
      { key: "wrapperBackground", label: "Wrapper background", type: "text", default: "", note: "WrapperBackground; set inline on the list, e.g. rgb(185, 221, 230)" },
      { key: "orientation", label: "Orientation", type: "select", options: ["Horizontal", "Vertical"], default: "Horizontal", note: "-horizontal (inferred for Vertical)" },
      { key: "columns", label: "Columns", type: "select", options: ["2", "3", "4", "5"], default: "3", note: "-perRow3 (inferred for the others)" },
      { key: "preferred", label: "Preferred", type: "checkbox", default: false, note: "-preferred; the Benefit List Enhancement brand themes style these lists" },
      { key: "hideHeader", label: "Hide header", type: "checkbox", default: false },
      { key: "border", label: "Border", type: "checkbox", default: false, renders: false },
    ],
    slots: [{ key: SLOT_KEYS.benefit, label: "Benefit items", allow: ["benefitItem"] }],
  },

  benefitItem: {
    label: "Benefit Item",
    icon: "•",
    hint: "One item in a Benefit List: an image and text.",
    fields: [
      { key: "image", label: "Image", type: "url", default: "" },
      { key: "imageWidth", label: "Image width", type: "text", default: "", note: "Pixels; set on the image field (80 for icons, 200 for product tins)" },
      { key: "imageHeight", label: "Image height", type: "text", default: "", note: "Pixels (80 for icons, 125 for product tins)" },
      { key: "alt", label: "Alt text", type: "text", default: "" },
      { key: "description", label: "Description", type: "html", default: '<div class="text-base text-center pt-10 px-30"><p>Benefit text.</p></div>' },
      { key: "ctaUrl", label: "CTA link", type: "text", default: "" },
      { key: "ctaText", label: "CTA text", type: "text", default: "" },
    ],
    params: [],
    slots: [],
  },
};

/** The root of every build: a plain list of components. (Older builds had a Width Control Container here; normalize() converts them.) */
export const ROOT_TYPE = "page";

export function defaultsFor(type) {
  const c = COMPONENTS[type];
  const fields = {};
  const params = {};
  for (const f of c.fields) fields[f.key] = f.default;
  for (const p of c.params) params[p.key] = p.default;
  return { fields, params };
}

export function slotDef(type, key) {
  return COMPONENTS[type]?.slots.find((s) => s.key === key);
}
