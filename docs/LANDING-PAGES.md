# Landing page builder

A category page can carry a block of content above its product cards, in the spot where a category banner goes. The Landing Page builder (`/landing-builder/index.html`) builds that block from the **same components as the product detail page builder** (Full Width Banner, Width Control Container, CB1, Benefit List Container, Benefit Item, RichText) and previews it at every width.

It is the PDP builder code run in a second mode, not a copy. `landing-builder/index.html` sets `data-builder="landing"`; `pdp-builder/modes.js` turns that into the differences below. Everything else (component tree, inspector, add / move / duplicate / remove, optional Width Control Container, export) is shared, so a change to a component shows up in both.

## What differs from the PDP builder

| | PDP builder | Landing page builder |
|---|---|---|
| Preview width | the 1170px About section | the full page width (a banner runs edge to edge) |
| Root of a build | "Page content" | "Landing page content" |
| Brand Themes | yes (chosen on the PDP item) | none (the panel is hidden, nothing is loaded) |
| Saved builds | `localStorage` keys `pdp.*` | `lp.*`, so the two lists never mix |
| Export file | `kind: "pdp-build"` | `kind: "landing-build"` (each builder refuses the other's files) |
| Example | Exceed Mints 3-Pack | Featured This Month |

## What the Featured This Month page has above its product cards

Read on 2026-12-28 from the US stage page (`/productstore/featured-this-month`, December 2026 content) and, for the placeholders, from its Final renderings in Sitecore (item `{8F8B5E32-20F8-4AB4-8C7B-5A5BB996CA92}`, en-US). Three blocks come before `div.p-catListing` (the product cards), after the breadcrumb:

1. **Full Width Banner**, edge to edge, in `div.pb-10.lg:pb-20`. Markup `a.m-fwBanner.-h-lg.-stackMobile`, text row `-w-xs -left -middle pt-24`; desktop / medium / small images; the text is "More Time for **What Matters**" plus a paragraph.
2. **Width Control Container** (`o-widthControl mx-auto w-full max-w-full to-md:px-10 md:max-w-contain md:py-40`, so Width class override `to-md:px-10 md:py-40`) holding a **Benefit List** with three columns, no header, white background (`rgb(255, 255, 255)`). Each item is a 370×230 image, an `h3`, a line of text and a bold link ("Let's Get Baking ❯").
3. **Benefit List** with five columns on a beige band (`rgb(247, 242, 238)`), not inside a container. A header (`h3` and a line of text) and five items with 210×210 images, a bold title and a line of text.

The builder's example reproduces exactly this, with the real images and copy, and renders within a few pixels of the page at desktop width (blocks 400, 509 and 533px against 400, 509 and 525px on the page).

### Sitecore, as far as it was read

- The blocks sit in a placeholder under `/main`: the Final renderings put the Benefit Lists, a Width Control Container and its items under `/main/full-width-container/…` and `/main/…`, and the mix-in ads under `/main/mix-in-ad-items-{uid}-0`. The exact top-section placeholder and how the Full Width Banner is attached were not traced.
- Rendering IDs are the PDP ones: Width Control Container `{98028B02…}`, Benefit List Container `{C564BAE4…}`, Benefit Item `{99BABDC2…}`. The page also has a button rendering (`{6B7A1EF1…}`) that the builder does not model.
- On this page the Benefit Item parameters include more than the PDP builds use: Add border, Border Width / Color / Rounded Corner, BackgroundColor, Image Rounded Corner, ImageAlignment, CTAClickableAreaOptions and BackgroundVerticalAlignment. The builder models none of them yet; its items always render as the plain centered item.
- Not read: the banner's link, the datasource items, and the mobile image inside the banner text (`img.md:hidden`, empty `src` on stage), which the example leaves out.

## Verified against the page (and not)

- Checked: block structure, class names, the 5 / 3 columns, image sizes and block heights at desktop.
- Not checked: tablet and phone layouts against the page (the PDP comparison method, an iframe at each width, would do it), and any Sitecore-side parameter beyond the ones listed above.
