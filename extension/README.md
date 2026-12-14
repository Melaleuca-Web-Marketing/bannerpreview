# Melaleuca Content Testing Tools (browser extension)

Part of Content Builder Tools (see the repository README). Lives in `extension/`.
Load: chrome://extensions -> Developer mode -> Load unpacked -> pick this folder.

## Popup tabs
- **Tools**: the preview tools and Culture Links (below).
- **New Stamp**: summary of the last New Stamp Audit and a button that opens it (see below).

## Tools

### Culture Links
- Red glow + label: link goes to a different culture than the page (e.g. ie link on pl site).
- Orange dashed: stage page links to a production host (right culture, wrong environment).
- Bottom-right badge shows the count; click it to jump through offenders.
- Hover a flagged link to see the full URL in the tooltip.

Hosts understood: `www.melaleuca.com` (US), `xx.melaleuca.com` and `productstore2-xx-preview.melaleuca.com`.
GB and UK are treated as the same culture. Edit ALIASES / parseHost in content.js if the UK
site uses a different code.

### Variable Window Builder (`var-window/index.html`)
Builds the row of variable windows under the Hero Slide (usually three `m-varWindow -md` articles).
The preview uses the real production markup (`ARTICLE.m-varWindow > A.m-varWindow__anchor` with the
`-mobile` / `-desktop` background-image divs and `m-varWindow__content`) inside the same width-control,
section and flex-row wrappers, rendered with the live `app.css` at 320, 415, 576, 768, 992, 1210 and 1440px.

- **Row**: quick layouts (3 × medium, 2 × large, large + medium, …) and per-window add / duplicate / remove / reorder.
  Sizes follow the site: small 270px, `-md` 370px, `-lg` 570px; windows stack below 992px.
- **Content** (per window, per language): the HTML of the block inside the window, `div.m-varWindow__content`, is what you edit.
  The copy, its alignment classes (`-left/-center/-right`, `-top/-middle/-bottom`), text color and sizes all live in that HTML,
  so there are no separate copy fields. It's the same CodeMirror editor as the banner tools (class suggestions and hover
  info from `app.css`, unknown-class and unclosed-tag warnings, Format with Shift+Alt+F). A language you haven't edited
  shows the first language's block; *Copy from …* re-copies it and *Starter block* resets it.
- **CSS** (per window, all languages): applies to the window's `<article>`: plain declarations style the window, and nested
  selectors (`.m-varWindow__content { … }`, `h2 { … }`) style its parts. *Copy CSS* outputs every window's CSS targeted by
  position (`.m-varWindow:nth-child(n)`) for pasting into the CMS / Optimizely.
- **Images**: desktop (≥ 992px) and mobile (below; falls back to the desktop image) per language: drop a file,
  choose one, or paste an https URL, with the background anchor (`-left/-center/-right` × `-top/-middle/-bottom`).
- **Window**: size (small / `-md` / `-lg`), link and rounded corners.
- **Checks** under every viewport: text running past the bottom or right edge of a window, a row wider than the
  viewport, plus missing copy / desktop images. **Text expansion** (+30 / 50 / 100%) simulates longer translations.
- **Import from tab** (also in the popup) reads a row of variable windows from an open melaleuca.com page, keeping each
  window's content HTML, image URLs and link. If the page has several rows (the home page has a second one further down),
  a picker shows each row with its window images, titles, size mix and where it sits on the page (flagged *Optimizely* when
  it's inside an Optimizely-managed block); import one, or *Import all rows* as separate saved rows.
- **Other cultures**: with the build open, open the same page in another culture (e.g. the Spanish site, `?sc_lang=es-US`)
  and click *↧ From tab* next to the language tabs. Pick the matching row (rows with the same number of windows are
  offered first), confirm the language code (detected from `sc_lang`, else the page language plus the country from the
  host), and each window gets that culture's content HTML and images, matched by position. Size, link, image anchors and
  CSS stay shared. Repeat for each culture; *+ Language* still adds one by hand. **Copy HTML** outputs the production markup for the current language
  (uploaded images appear as `IMAGE_URL_HERE`). Rows are saved in the browser; *Export* / *Import file* share a
  `.varwindow.json`.

### SKU Jump
Jump to a product on the site you're on. Opens `<current site>/product/<SKU>` (works on production, stage and UAT hosts).

- **Keyboard shortcut: Alt+Shift+K** toggles a small "Go to SKU" box. Type 3-8 digits and press **Enter** (same tab)
  or **Ctrl+Enter** (new tab); **Esc** closes it. If text that looks like a SKU is selected, it's pre-filled.
- **Right-click** selected SKU text and choose *Go to SKU "…"*. Selecting something that isn't a SKU opens the box with a note.
- Change the shortcut at `chrome://extensions/shortcuts`. Chrome may not assign it if another extension already uses it.
- Works on any melaleuca.com page and ignores the on/off switch (that only controls Culture Links).

### Category Banner, Hero Slide and Mix-In Ad Preview
Replaces the "Category Banner Live Preview" VS Code extension. Three tools, opened from separate cards in
the popup, each in its own tab:

- **Category Banner Preview** (green, `banner-preview/index.html`): the full-width banner at the top of a
  category page.
- **Mix-In Ad Preview** (violet, `banner-preview/index.html?tool=mixin`): the ad card inside the product
  grid. It's rendered as the first card of the real grid, beside product cards: 2 per row, 3 from 992px,
  4 from 1210px, with the filter menu from 768px. The card is at most 230px wide (about 145px at 320 and
  190px at 415) and at least 450px tall, and stretches to its row. The tile header shows the ad's size.
  The background is anchored top-left (crops right/bottom); the mobile image is optional, and without one
  the desktop image is used at every width. "Show product cards beside the ad" turns the neighbors off.

- **Hero Slide Preview** (orange, `banner-preview/index.html?tool=hero`): a home page carousel slide
  (`m-fwBanner -h-lg -slide -stackMobile`) rendered inside the real `.o-heroCarousel`, so the arrows and the
  dots/pause pill sit exactly where they do live. Height defaults to `-h-lg` (380px; `-h-md`, `-h-sm-md`,
  `-h-sm` available). The button is generated by the CMS outside your HTML, so it's set under
  *Slide & button*: color (`bg-green`, `bg-dark`, `bg-white`, …), link, and text per language (text
  expansion applies to it too). Checks added for slides:
  - the button off-center from the copy (it centers on the copy column, so padding/margins on the copy
    move the text but not the button), with the copy and button centers drawn;
  - copy or the button under the arrows or dots (shown as purple dashed zones);
  - white copy on the white area below the image on phones (`-stackMobile` stacks the copy under a
    210px image below 768px; use `md:text-white`);
  - the slide growing past its height (768px and up; on phones it stacks and grows by design);
  - **extra margin on the button** (sometimes added in Optimizely to nudge the copy away from objects in
    the image). Import from tab keeps the button's exact classes and inline styles, so the preview matches
    the live slide; anything beyond the standard CMS button (e.g. `md:ml-60`, `style="margin-top: 8px"`)
    is listed read-only under *Slide & button* with a *Remove extras* button. It can't be added or edited
    in the tool. Each tile measures the margin from the live CSS at its width (so `md:` classes only count
    from 768px), shows it in the header (`button margin ←60px`) and hatches it next to the button. This
    also works for a whole slide pasted from the site.

They share the same engine and features (below) but keep **separate saved items, settings and custom
templates**, and look different so they aren't confused. Pasting another tool's markup (a whole
`m-fwBanner -slide` in Category Banner Preview, a `m-mixinAd` in Hero Slide Preview, …) shows a warning
with a button that moves the item to the right tool. Import from tab only picks up that tool's kind
(hero slides from the home page carousel, skipping Slick's cloned slides, including the button's text,
color and link), and export files are marked with their tool so they can only be imported into it.

Features (both tools):

- **Copy**: paste the banner HTML, either the contents of `.m-rte` or the whole `<a class="m-fwBanner">`
  copied from the site. Every viewport updates as you type (no reloads). One tab per language;
  the first language is the reference. The editor is a code editor (CodeMirror):
  - Syntax colors, line numbers, wrapping, auto-closing tags, folding, Ctrl+F search, undo per language.
  - **Class suggestions** inside `class="…"`, read from the live app.css: CSS value next to each, color
    swatches, and breakpoint/state prefixes (type `md:` to see only classes that exist at that breakpoint).
    Ctrl+Space opens them. Hover any class to see its CSS and the breakpoint it applies at.
  - Classes that aren't in app.css are underlined, with "did you mean" fixes (`pl-65` → `pl-64`, `pl-60`, `pl-70`).
  - **Right-click a class** for its scale: every class that sets the same property at the same breakpoint,
    sorted by value (`pl-18 · pl-20 · pl-24…`, `md:text-2xl 24px · md:text-2xl-2 28px · md:text-3xl 30px`,
    font weight, line height, letter spacing, negative margins; colors show swatches). Hover a value to
    preview it in every viewport, click to keep it (one undo step), Esc or click away to put the original
    back. **Ctrl+Alt+↑/↓** steps the class under the cursor to the next larger/smaller value.
  - Unclosed / stray tags are underlined in red.
  - **Format** (Shift+Alt+F) indents the HTML without changing how it renders: inline text and
    `span`/`strong`/`a` runs keep their exact spacing.
  - **Classes…** opens a reference: the brand color palette (every `text-`/`bg-`/`border-` class per color),
    typography, spacing, sizing, layout and components, filterable by breakpoint. Click to insert at the cursor.
- **Viewports**: the site's Tailwind breakpoints: XXS 320, XS 415, SM 576, MD 768, LG 992, XL 1210.
  Jump to one with the buttons under the toolbar (each has a status dot) or **Alt+1…9** in order
  (Alt+0 = Free width); the button for the viewport at the top of the preview is highlighted.
  *Breakpoint edges* adds 414/575/767/991/1023/1209; *Free width* is a tile you can drag to any width.
  Edit the list under Settings.
- **Background images**: desktop (≥1024), tablet/medium (576–1023), mobile/small (≤575). Drop a file,
  click to browse, or paste an https URL. Pasted full banners use their own images unless you set one.
- **Keep-out zones**: drag over the products/faces in each image. The image crops differently at every
  width (object-fit: cover), and zones follow it; any line of copy that touches a zone is flagged red.
  The editor also shows what part of the image is visible at the narrowest/widest width.
- **Center copy** (per image: horizontally, vertically or both): measures the empty space the copy sits in,
  from the banner edges to the nearest keep-out zone (where the objects begin), and draws the gaps on each
  side in px, plus a readout in the tile header. Green = balanced; amber = off by more than the tolerance
  (Settings, default 6px). It's a visual aid only (no warnings). For a different space, draw a *Copy area*
  in the zone editor.
- **Checks** under each tile: copy overlapping a zone, copy running outside the banner or a clipping box,
  horizontal scroll, banner taller than its set height, broken images, missing images.
- **Text expansion**: lengthen the copy (+15–100%, or *Smart*, which grows short strings more, like real
  translations) and add *Accents* (Ä É Š ą ł) to judge localized copy before you have it.
- **Check all languages**: renders every language at every viewport and shows a pass/fail grid;
  click a cell to jump to it. **Compare languages** shows all languages side by side at one width.
- **Snippet lint**: unclosed tags, images without alt, http:// images, English (`--enus`) assets left in
  another language, copy identical to the reference language.
- **Layout grid**: *Grid* in the toolbar draws translucent columns over every banner/slide/ad; the ⚙
  button sets columns per screen size (phone <768 / tablet / desktop ≥1024; default 4/8/12, and 4 at every
  size for mix-in ads), gutter, outer margin, optional baseline rows, and whether it fits the whole banner
  or its content area (the copy container inside its padding, e.g. the 120/170px on hero slides). Each
  tile's header shows the column width at that viewport (`grid 12 × 30px`).
- **Design overlays**: add the XD export or paste a screenshot (Ctrl+V). It's sized to the banner box
  (fit width / fit height / stretch / actual pixels) and shown on the viewport you pick, or on every
  viewport that uses the desktop, tablet or mobile image. Compare with *Overlay* (opacity, *Difference*),
  *Swipe* (hover across the tile) or *Below* (design under the build). Turn on *Move* to drag it into
  place; arrow keys nudge 1px (Shift = 10px). X/Y/Scale fields fine-tune it.
- **Banners**: each banner (copy, images, zones, designs) is saved in the browser. Use *Duplicate* for next
  month's version, *Export*/*Import file* to share a `.banner.json` with teammates, and
  *Import from tab…* (or **Import banner from this tab** in the popup) to pull a banner off a live or
  stage melaleuca.com page, as a new banner or as another language of the current one.
- **Templates**: Category banner (with height/width/alignment options matching the `m-fwBanner` modifiers),
  Mix-in ad, or your own page-context HTML (same `@@BANNER_SNIPPET@@` tokens as the VS Code extension).

Styles come from the live `app.css` and the brand font kits (editable under Settings), so the preview
matches production. Scripts in snippets don't run (extension pages block inline scripts).

#### Editor bundle
Chrome extensions can't load code from a CDN, so CodeMirror is bundled into
`banner-preview/vendor/codemirror.js`. Source and pinned versions are in `banner-editor-src/`;
to update: `cd banner-editor-src && npm install && npm run build`.

### New Stamp Audit (`new-stamp/index.html`)
Finds SKUs whose "New" stamp should come off because they've been on the website for more than 90 days.

- **Input.** Paste the results of the New-stamp SQL script, header row included.
  - `SKU` + `CountryID` columns (1 = US, 2 = CA, 26 = MX): one row per SKU and country, each checked against that
    country's Web availability only (the *Countries* checkboxes don't apply). An unmapped CountryID is marked
    *Unknown country* instead of being checked.
  - Just a `SKU` column: only that column is used (other number columns are ignored), checked against the selected
    countries.
  - No header: every 3–8 digit number counts as a SKU.
  - Duplicate rows are skipped.
- **Lookup.** ProductService `GlobalProductInformation`
  (`https://apincde.melaleuca.net/ProductService.API/v1`, `SoftwareSystem: NorthAmerica`; both editable under
  *Product service*). Each SKU is fetched once however many country rows it has: 10 SKUs per request (repeated
  `skus=` parameters), 3 requests at a time. A request that gets no response in 60 s, a network error, or a 5xx/429
  is retried once automatically after 2 s; whatever still fails is marked *Error*.
- **Rule.** Uses `channelAvailability` rows with `salesChannel: "Web"`. Per country, the current Web window counts
  (else the most recent one that started), so a relaunched SKU counts from its relaunch. A SKU is flagged
  **Remove stamp** when its Web start in any selected country is more than N days before the *As of* date
  (N = 90 by default; countries US / CA / MX selectable).
- **Statuses.** *Remove stamp* (noting "No longer on the web" when no Web window is live), *Keep* (with the date
  it reaches 90 days), *Not on the web yet*, *No Web channel*, *Not found*, *Unknown country*, *Error* (with
  *Retry failed*).
- **Output.** Status counts (click to filter), search, sortable columns (a Country column with SKU + CountryID input,
  else web start and days per country), *Export CSV*, and copy buttons:
  - *Copy SKU + CountryID to remove* (tab-separated, with a header) or *Copy SKUs to remove* (one per line)
  - *Copy as comma list* (unique SKUs)

  The last audit and input are kept.

## Adding more tools
The popup is organised into tool cards (`<section class="card">` in popup.html) under a shared
header and on/off switch. Add a new card there, and its logic alongside the existing code.
Storage keys (`ignoreRules`, `showIgnored`, `enabled`) are unchanged from the original build, so
existing settings carry over.

## Builders on localhost (and driving them from an AI agent)

The repository includes a small local server that serves the builder pages as ordinary web pages (`npm start` in the repository root; port 3100 by default, see the repository README):

| Tool | URL |
|---|---|
| Category banner | `http://localhost:3100/banner-preview/index.html` |
| Mix-in ad | `http://localhost:3100/banner-preview/index.html?tool=mixin` |
| Hero slide | `http://localhost:3100/banner-preview/index.html?tool=hero` |
| Variable windows | `http://localhost:3100/var-window/index.html` |

They are the same files as the extension's pages. Differences on localhost: saved items live in the browser's localStorage for that address and port
(move them with **Export** / **Import file**), class suggestions need the stylesheet supplied once (the **Send to Builder** bookmark sends it, or use **Load class list…** under the Copy box; it is remembered), and **Import from tab** isn't
available (use the bookmarklet below).

**Agents.** Each page defines `window.contentBuilders`, so an agent that can run JavaScript in the page (Claude in Chrome's `javascript_tool`) can
build and check content without clicking through the editor. Calls run the same code the page's buttons do, and the page shows what the agent is doing.

```js
await contentBuilders.ready;
contentBuilders.describe();                 // valid layout classes, button colors, workflow
await contentBuilders.load({
  copyHtml: '<h2 class="text-white text-4xl font-bold">Fall Savings</h2>',
  layout: { height: "-h-md", width: "-w-md", align: "-left" },
  images: { desktop: "https://…/hero.png" },   // missing slots fall back to desktop
  // hero: cta: { text: "SHOP NOW", href: "/shop", color: "bg-green" }   mix-in: neighbors: true
  // translations: [{ lang: "es-MX", copyHtml: "…" }]   textExpansion: "smart" | "15" | "30" | "50" | "100" (preview only)
});
const r = await contentBuilders.check();     // { ok, problems[], viewports[], lint[] }; check({ allLanguages: true }) covers translations
contentBuilders.getMarkup();                 // { markup, notes } paste-ready HTML for the CMS (never text-expanded)
```

Also: `getState()`, `lint()`, `setViewports([1210, 768, 415])`, `showViewport(415)` (scroll it into view before a screenshot). Variable windows:
`load({ windows: [{ size, desktopImage, mobileImage, contentHtml, css, … }] })`, and `getMarkup()` also returns `css`.
`load()` creates a new saved item named "Agent: …" and never overwrites your existing ones.

### Importing a banner that is already on the website

In the extension, **Import from tab…** reads an open melaleuca.com tab. On localhost that isn't possible, so use the bookmarklet:

1. Click **Import from tab…** in a builder page, and drag the **Send to Builder** link to your bookmarks bar (once).
2. Open the page on melaleuca.com that has the banner, hero slide or mix-in ad, and click **Send to Builder**.
3. The Builder opens (allow pop-ups for melaleuca.com if asked) and shows "Which banner?", then "Import into…" (a new item, or a language of the open one).
   If the page has other kinds too (for example mix-in ads on a category page), it offers to open that tool and import them there.

The bookmarklet carries the extraction code with it and only sends data to the builder address it was made on. The builder only accepts it from
`https://*.melaleuca.com` / `*.melaleuca.net` pages, and keeps only the expected fields (sizes and types are checked). If the bookmarklet is
rejected by a page or you'd rather not, paste the banner's HTML into the Copy box instead.

**Agents:** on a builder page, `contentBuilders.extractorSource()` returns JavaScript to run in a live melaleuca.com tab; it returns the banners found there.
Then `await contentBuilders.importExtracted(banner)` (one element of that array, or `(array, { index })`) creates a new item with its copy, images, layout and
button. It must match the tool (category banners here, `?tool=hero` for hero slides, `?tool=mixin` for mix-in ads).
