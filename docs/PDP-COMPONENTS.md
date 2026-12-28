# Product Detail Page long-description components

Reference for the Product Detail Page (PDP) builder. It comes from reading Sitecore on dep2 (read-only, nothing edited) and the live product page `…/productstore/healthy-foods-and-drinks/exceed-mints-3pack`, "About this Product" section.

Items marked **(inferred)** were not confirmed against Sitecore or code and need checking before the builder relies on them.

## How a long description is assembled

Components nest through **placeholders**. A container has one or more placeholder keys. A placeholder setting item (in `/sitecore/layout/Placeholder Settings/Feature/Shared/Common/`) lists which components it allows. Each component has:

- a **datasource template** (the content fields),
- a **rendering parameters template** (the options, mostly checkboxes and droplinks),
- optionally one or more **placeholders** for child components.

Exceed Mints 3-Pack, About section, as a tree:

```
Width Control Container              placeholder: width-control-container-items
├─ RichText                          green heading strip "NEW LOOK AND FORMULA" (inline background colour)  (inferred)
├─ CB1 (ContentBlock1)               placeholders: contentblock-left, contentblock-right
│    ├─ contentblock-left:  Content Block RTE        (heading + paragraphs)
│    └─ contentblock-right: Content Block Image      (image; becomes the background image from md up)
├─ Benefit List Container            placeholder: benefit-item
│    └─ Benefit Item ×3              (icon image + text)
├─ Benefit List Container            title + intro in the container's Formatted Title
│    └─ Benefit Item ×3              (product image + bold name + text)
└─ Full Width Banner                 (out of scope for now)
```

The heading strip is a plain div with an inline `background-color: rgb(10, 103, 70)`. Whether it is a RichText component with markup or something else was not confirmed.

## Component catalog

Sitecore paths are under `/sitecore/templates/Feature/Shared/Common/` (datasource templates) and `…/Common/Properties/` (parameters templates).

### Width Control Container
- Rendering: `Width Control Container`
- Placeholder: `width-control-container-items`. Allows 193 components (including CB1, Benefit List Container, RichText).
- Parameters (`Width Control Container Props`): `ContainOnDesktop`, `ContainOnMobile`, `Remove Padding` (checkboxes), `Width Class Override` (text).
- Rendered as `div.o-widthControl mx-auto w-full max-w-full md:max-w-contain`. Content max width is 1170px.
- **Optional in the builder** (since 2026-12-28). A build's root is "Page content", a plain list, and blocks sit directly on it, as the 2-Pack does on the stage page (the About section already renders at 1170px). Add a Width Control Container as an ordinary component only when a page uses one. On a container, "Remove container, keep contents" drops it and moves its contents up; on the page root, "Wrap all in a Width Control Container" puts everything inside one. Builds saved with the container as the root are converted when opened: a container with default options is unwrapped, one with options set is kept as the only component. The Exceed Mints example keeps its container.
- Editing the structure: each row in the tree has ▲ ▼ ⧉ ✕ buttons (shown on hover and on the selected row); the Delete key removes the selected component when the cursor is not in a field.

### CB1 (ContentBlock1)
- Rendering: `CB1`. Datasource template `Content Block CB1` has **no fields**; it is purely a container.
- Placeholders: `contentblock-left` and `contentblock-right`, each allowing **Content Block RTE**, **Content Block Image**, **Content Block Video**.
- Parameters (`Content Block CB1 Properties`):
  - Content section: `LayoutGrid` (droplink), `MobileSwap`, `MobileContain`, `Remove Default Padding`, `Remove Vertical Padding`, `No Mobile Image` (checkboxes).
  - Columns section: `Left Full Width`, `Right Full Width`, `Remove MaxWidth` (checkboxes).
- `LayoutGrid` options: `50-50`, `40-60`, `60-40`, `30-70`, `70-30`. The live page shows `-w5050` for 50-50, so the class is probably `-w` plus the digits **(inferred)**.
- `MobileSwap` renders `-mobileSwap` (confirmed on the live page).
- Rendered as `article.m-contentBlock` with `__backgrounds > __bg -desktop`, `__columns > __col × 2`.

### Content Block RTE
- Datasource template `Content Block RichText`: `Description` (Rich Text).
- Rendered inside `m-contentBlock__col > __rte > m-rte`. The rich text carries its own Tailwind classes (padding, heading sizes), for example `text-left text-base md:text-lg lg:text-xl px-10 md:py-30 …`.

### Content Block Image
- Datasource template `Content Block Image`: `Image`, `Mobile Background Image`, `Tablet Background Image` (all CDN Media).
- Parameters (`Content Block Image Properties`): `No Desktop Image`, `Use Hidden Instead of Opacity` (checkboxes).
- On the live page the same image is both the desktop background (shown from md up) and a `m-contentBlock__media` image shown only below md (`md:opacity-0`).

### Content Block Video
- Allowed in both CB1 placeholders. Not inspected.

### Benefit List Container
- Datasource template `Benefits Container`: `Formatted Title` (Rich Text). The "Find Your Favorite Flavor" header and intro on the live page come from this.
- Placeholder: `benefit-item`, which allows only **Benefit Item**.
- Parameters (`Benefits Properties`): `Orientation` (droplink), `Columns` (droplink), `Preferred` (droplink), `Hide Header`, `Border` (checkboxes).
- `Orientation` options: `Horizontal`, `Vertical`. `Columns` options: `2 Column`, `3 Column`, `4 Column`, `5 Column`. `Preferred` has one option, `Preferred`.
- The live page shows `m-benefitsList -horizontal -perRow3`, so those map to `-horizontal` and `-perRowN` **(inferred for the other values)**.

### Benefit Item
- Datasource template `Benefit Item`, inherited fields: `Description` (Rich Text), `Image` (CDN Media), `CTA` (General Link).
- Rendered as `li.m-benefitsList__item -centerImage` with `img.m-benefitsList__image` and `div.m-benefitsList__description`.

### RichText
- Datasource template `RichText`: `Description` (Rich Text), `Hide in Mobile App` (checkbox).
- Rendering parameters template `RichText Rendering Parameter`: **not read**.

## Responsive behavior observed (Exceed Mints page)

Widths are the iframe's CSS width minus its scrollbar. `md` is 768.

| Width | CB1 | Benefit items | Type |
|---|---|---|---|
| 320–576 | column-reverse: image above text, no background image | 1 per row | h2 28px, body 16px |
| 768 | row, 50/50, background image on | 3 per row | h2 40px, body 18px |
| 992 | row, 50/50 | 3 per row | h2 48px, body 20px |
| 1210 | row, 50/50, 585px columns | 3 per row | h2 48px, body 20px |

The Width Control container caps at 1170px.

## Still to read

- The rendering definitions (datasource location, placeholders) for Benefit List Container and RichText.
- `RichText Rendering Parameter` fields.
- Exactly how each droplink value becomes a CSS class (needs the view code, or comparison across pages).
- Where datasource items for these components live, and how child datasources are attached.
- The Content Block Video datasource.
- Which other components the team uses in long descriptions beyond these five.

## Brand Themes

The PDP item has a **Brand Theme** multilist. Each theme is an item under `/sitecore/content/Shared/Data/Brand Themes/` (template `Foundation/Products/Brand/Brand Theme`) with one field, **Css Links**, holding a stylesheet link such as `<link rel="stylesheet" href="…">`. The page loads the linked CSS. Themes are not part of the long description's HTML.

Read on dep2 and confirmed on the live Monthly Special Travel Bundle page:

| Theme | Stylesheet | Effect |
|---|---|---|
| Benefit List Enhancement with IMG Background | `…/na/documents/product-store/testapp.css` | Image 180×180 with `background-color: #f7f7f7`, `border-radius: 33px`, `padding: 10px` |
| Benefit List Enhancement no IMG Background | `…/na/css/detail-pages/benefitlist-enhancement-no-img-background-color.css` | Same size; transparent background and no padding |

Both themes also remove the item border, set the list's max width to 1210px, and from md up give the image `margin: 0 16px 0 10px`. **Every rule is keyed to `.-preferred`**, the class the Benefit List Container's **Preferred** option adds. A theme does nothing to a list without Preferred checked.

Other themes in the list (Access, Alloy, Cardiomega, CellWise, Ecosense, Elevate, Fiberwise, Florify, …) are brand themes and were not read. The Travel Bundle page also loads `brand-peak.css`, which is empty.

In the builder, themes are all **off by default**. Turning one on loads its stylesheet in the previews, and the Output notes which themes to select on the PDP item. A "other theme stylesheets" box takes any other theme's link. With a Preferred, 2-column list and the "with IMG Background" theme on, the preview matches the live page at 415, 768 and 1210: 180×180 image, `#f7f7f7`, 33px radius, 10px padding, 10px/16px margins from md, no item border.

## Wrapper options (found building the Coco & Lala PDP)

The parameters templates for **CB1** and **Benefit List Container** (and the Full Width Banner props) inherit the same shared templates, which hold options the builder had not modelled:

- **WrapperBackground** (text): the color behind a component. On a CB1 it is set inline on `m-contentBlock__backgrounds` (`style="background-color: …"`), as on the live Elevate Pre-Workout page. On a Benefit List it is set inline on the `m-benefitsList` article. The builder has a "Wrapper background" option on both.
- **Padding** (top, right, bottom, left) and **Margin** (top, bottom) droplinks. The value lists were not read, so the builder does not model them yet.
- **Color** (a theme color, text), **Hide For WeChat**, and for CB1 **HorizontalAlignment** and **VerticalAlignment** droplinks. Benefit Lists also inherit desktop and mobile background images. Not modelled yet.
- The Full Width Banner datasource has a **Background Color** field (shows behind the text, such as under the image when the banner stacks on mobile). The builder has it.
- A CB1 whose image shows as a picture instead of a background (**No desktop image**) renders `<picture>` with a `(min-width: 1024px)` source for the desktop image and the mobile image as the default, as on live pages. The first column always carries `right-ee`, even when it holds the image.

## Image height in a CB1 (what the live component can do)

Only two modes exist, and the builder follows them:

- **Background mode** (default, No desktop image off): the image is `m-contentBlock__bg -desktop` with `background-size: cover` across the whole block, so it always fills the block's height. It needs a full-width composite image (for example 2340×1240 for a 1170-wide block, with the empty half on the text side). The column's own image is a mobile-only copy; turn on **Use hidden instead of opacity** (`md:hidden`) as the Elevate page does, so the invisible copy takes no space.
- **Picture mode** (No desktop image on): the image is an `<img>` in its column, scaled to the column width, so its height is fixed by its aspect ratio (a 1170×980 image in a 585px column is 490px tall). The block grows to fit the text and the image does not stretch. Below 1024px the mobile image is used instead (a different crop), so the height changes there. Fit the text to the image height, or accept the gap.

## Putting a build into Sitecore (learned on the 2-Pack page, dep2)

- **Layout lives in the version's Final renderings field**, a delta XML (`<r><d id="{device}"><r uid=… p:before/p:after=… s:ds=… s:id=… s:par=… s:ph=… />…`). `pdp-builds/sitecore-backups/gen-2pack-layout.mjs` writes it from the datasource IDs. The rendering IDs are: Width Control Container `{98028B02…}`, CB1 `{67AC613B…}`, Content Block Image `{1B4D8946…}`, Content Block RTE `{86158159…}`, Benefit List Container `{C564BAE4…}`, Benefit Item `{99BABDC2…}`.
- **Parameter names go in with literal spaces** (`Remove Default Padding=1`). Encoding them as `%20` gets them mangled to `Remove_20Default_20Padding` and silently ignored. Only the values are URL-encoded (dropdown values are item IDs, e.g. `LayoutGrid=%7B…50-50 item…%7D`).
- **Dropdown values are IDs**: LayoutGrid 50-50 `{DED5250D…}`; Columns 2 `{C1231C72…}`, 3 `{E2582149…}`, 4 `{63612555…}`; Orientation Horizontal `{D3783D1A…}`, Vertical `{138E0B80…}`; Preferred `{FC9DF305…}`; ImageAlignment Center `{3D1A8116…}`.
- **The CB1 background color is the `Color` parameter** (hex, for example `#BADEE7`), not `WrapperBackground`. A Benefit List's `Color` is its background too. This is how the Elevate page does it.
- **Blocks are direct children of the `about-product` placeholder**; a Width Control Container is not needed for width (they render 1170px).
- **Saving a page item** that has the required `Product` field empty shows "Some of the fields in this item contain critical errors" and does nothing until you confirm it.
- **Datasource field editing**: fields are plain text boxes in raw-values mode; set the value and Save. Image fields hold `<image mediaid="{ID}" alt="…" width="…" height="…" />`.
- **Content Block Image parameters** (checked in preview on the 2-Pack page): a **picture-mode** image (shown at every width, the photo beside the text) takes **no parameters**. "No Desktop Image" alone gives it `md:opacity-0` and adding "Use Hidden Instead of Opacity" gives `md:hidden`, so the picture disappears from md up. A **background-mode** image (the hero, photo as the block's background) takes **No Desktop Image = 1 and Use Hidden Instead of Opacity = 1**: the first is what hides the small column copy from md up (Use Hidden only turns `md:opacity-0` into `md:hidden`). With Use Hidden alone the copy stays visible over the background (seen on the 2-Pack stage page, 2026-12-28). The builder's "No desktop image" option is its own preview setting and does not map to the Sitecore parameter of the same name.
