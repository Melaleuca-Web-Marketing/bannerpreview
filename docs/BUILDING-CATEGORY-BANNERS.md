# Building category banners from a design (instructions for Claude)

Use this when asked to build category banners from a design board in the Banner Preview builder. It is based on the January 2027 Cleaning & Laundry build. The finished example is `banners/2027-01-category-banners/` (`build.mjs` regenerates the six files). Turning the finished banners into Sitecore items is a separate step: see [SITECORE-BANNER-DATASOURCES.md](SITECORE-BANNER-DATASOURCES.md).

## 1. A request template

Paste this and fill in the blanks:

> Build the category banners for **[User Story #, title]**.
> Design reference: **[design board URL]**, **page [n of m]**. Category banners only (mix-in ads are done later).
> Images are on the CDN, same folder and naming for every banner: **[URL of one image, e.g. …/banners/2027/0102/cat-cleaninglaundry-laundry-enus.jpg]**. Put them in the builder's **image fields**, not in the HTML. Don't use localhost.
> Builder: **[builder URL]** (use Chrome, already logged in).
> Test and build at 320, 415, 576, 768, 992 and 1210. **lg (992) uses the desktop text style, like xl.**
> Links are added in Sitecore; leave them as `#`.
> Requirements:
> - Text must not overlap the contents of the background images.
> - Line breaks must follow the design.
> - Use the colors and sizes from the design.
> - Follow how published category banners are written (look at the live category pages: **[URLs]**). Line breaks use `<br>` or `<span class="block … mb-0">`, never `w-NNN` classes. Use a `w-` class only when it is clearly better, and say so.
> - Use only Tailwind classes the site has (as the builder suggests).
> Ask me if you are unsure of something.

## 2. Workflow

1. **Read the design board.** For a DART board the banner text is real page elements over the background art, so read values from the page instead of guessing from a screenshot. Switch Desktop, Tablet and Mobile for each banner and read: font size and line height, weight, color, alignment, the text block's position and size in the banner (divide by the board's fit scale), the logo size, and where each line breaks.
   - A board's cards are `.banner.pv-item > .frame > .shot > .comp` with the design values inline (`--h`, `--lh`, `left`, `width`, `top`, `height`, `padding-top`). The banner art is 972×192 (desktop), 554×192 (tablet) and 320×200 (mobile). The "Details" panel lists each banner's destination (SKU or page); step through pages with the page's next button.
   - Note which banners are identical (for example Cleaning & Laundry and Laundry) and any small US/CA differences.
2. **Check the images.** The CDN files follow `…/banners/<year>/<mmdd>/cat-<category>-<name>{,-medium,-small}-{enus,enca}.jpg`. Confirm every one exists (fetch each URL) before building, and look at the desktop, medium (tablet) and small (mobile) art for where the product sits. A separate logo file is its own image.
3. **Study published banners** for the house style (see section 5): wrapper structure, type classes, how text is positioned. `contentBuilders.describe()` in the builder lists the valid layout options.
4. **Get the site's real class list.** The builder keeps a copy of `app.css` in IndexedDB (database `banner-preview`, store `blobs`, key `site-app-css`); search it with regexes. Don't assume a Tailwind default exists. This site's scale is sparse and in px.
5. **Build in the builder** with `await contentBuilders.load({ copyHtml, layout, images })`, put the CDN URLs in `images` (desktop, medium, small), then `await contentBuilders.check()`.
6. **Measure and tune** every banner at all six widths (section 4) until the text block lands where the design puts it.
7. **Generate the delivery files** with `build.mjs`: one `.html` per banner and locale, `href="#"`, the banner markup between `<!-- BANNER START -->` and `<!-- BANNER END -->`, images referenced by their CDN URLs.
8. **Re-check** that the builder items and the delivery files have identical copy (compare lengths or text), that every image loads, and that the builder's analyzer says "Clear" for each banner.
9. **Clean up** anything you created that isn't a deliverable (probe items, backup keys you made), and say what you left.

## 3. Site facts that decide the layout

- **Breakpoints are min-width:** `sm` 576, `md` 768, `lg` 992, `xl` 1210. Base styles are mobile.
- **Image switch** is at 1024 (desktop art), 576 (tablet/medium art) and below 576 (mobile/small art). There is no 1024 class, so the 992 tile still shows the **medium** art. That is why `lg` text positions are tuned to the tablet art scaled to the 992 banner width, while the type, line breaks and logo use the desktop style.
- **Banner widths in the builder:** 320→320, 415→415, 576→576, 768→576 (the sidebar appears), 992→794, 1210→1004. The design's "desktop" banner is about 972 wide and "tablet" about 554, so scale the design's x positions by `bannerWidth / designWidth` (cropped if the art is `cover`-fitted).
- **Banner height** is 200 below md and 192 from md up.
- **The row has padding that utility classes cannot override:** `.m-fwBanner__row.-columns` has 15px top and bottom padding below 768 and 40px from 768 up; the columns have 15px side padding below 768 and 20px from 768 up. A row class such as `pt-24` has no effect. The usable text area is 112px tall from 768 up (192 − 80), which is why the wrapper is `height: 112px`.
  - Position text with margin and padding classes on a wrapper div, including negative margins (`-ml-5`, `-mt-3`). Subtract the side padding from the design's x.
  - `-middle` only centers vertically from md up. Below md use `pt-`/`mt-` to place the text.
  - If a block is taller than the usable area the banner grows past its height; the builder flags "Banner grew".
- **The text column shrink-wraps its content.** To center text in a set box give the wrapper an explicit width, or position it with padding so its center lands where the design's does.
- **The spacing scale is sparse (px):** `pl`/`pt`/`ml` have 0–10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 44, 48, 50, 60, 64, 70, 75, 80, 85, 90, 100 (and 150 for `pl`; 120, 144 for `ml`). Negative `ml` has -1 to -5, -10, -12, -15, -30, -50. Check a class exists before using it, including its breakpoint variants.
- **Type:** `text-base` 16, `text-2xl` 24, `text-2xl-2` 28, `text-4xl` 34. `leading-*` are ratios, so design line heights like 38/32/28 have no class; the site's normal line height (`leading-initial`) is within 1–2px of the design's. The brand headline blue `#004575` has no class and uses an inline color. `text-gray-150` is `#252525`; `text-white` exists.
- **Logos:** widths 86 and 107 don't exist; use `w-85` and `w-100`.
- **Line breaks:** `<br class="sm:hidden">` shows on mobile only and `<br class="hidden sm:inline">` from tablet up. A span that is `block` from sm and inline from lg (`sm:block lg:inline mb-0`) moves a word to its own line at tablet only. Use `&nbsp;❯` so the chevron never wraps alone.

## 4. Measuring against the design

For each preview tile (there is one iframe per width), take the union of the rectangles of the text and logo elements, relative to the `.m-fwBanner`:

- **Horizontal:** the block's center against the design's center. Tablet design centers scale by `bannerWidth / 554`; desktop centers scale (and crop) from the 972-wide design; mobile text starts at about x = 8, y = 15.
- **Vertical:** the block's center against the banner's center (96 of 192; 100 of 200 on mobile).
- **Wrapping:** the headline must wrap where the design wraps at mobile, tablet and desktop. Check the line count and the break words, not just the box.
- **Clearance:** no overlap with the product in the art. Look at a screenshot of each tile as well as the numbers.

Aim for within about 5px of the design at the sizes it shows, and report the rest. Work from the tiles at their whole-device-pixel widths (the builder snaps tile widths so display scaling cannot make a 992 tile miss `(min-width: 992px)`); measure the computed positions, not the labels.

## 5. House style for the HTML

Published category banners use this shape, and so should new ones:

```html
<div class="md:flex md:items-center md:mb-0 leading-initial" style="height: 112px;">
  <div class="mb-0 -ml-5 sm:ml-0 sm:text-center text-gray-150 sm:pl-44 md:pl-40 lg:pl-36 lg:pt-8 xl:pl-80">
    <img …logo… class="hidden sm:block sm:mx-auto sm:mb-8 sm:w-85 lg:w-100">
    <h2 class="font-light text-2xl sm:text-2xl-2 lg:text-4xl">…</h2>
    <p class="text-base mb-0">…</p>
  </div>
</div>
```

- Position with per-breakpoint padding (`sm:pl-NN md:pl-NN lg:pl-NN xl:pl-NN`), not width classes.
- Break lines with `<br>` or `<span class="block … mb-0">`.
- Layout fields in the builder follow published banners: `-h-sm -w-sm -left -middle`.
- Share the same classes between US and CA unless the design clearly differs; switch only the `enus` and `enca` image files.
- Give logo images real `alt` text; the background image is decorative.

## 6. Output

- `build.mjs` and one `.html` per banner and locale, named like `cleaning-us.html`. Images are the CDN URLs, so there is no `images/` folder to commit.
- Don't put the images in the HTML for the builder items. They go in the builder's image fields.
- In the final message, list anything that deviates from the design and why: classes the site lacks (for example logo 100px against the design's 107), design differences between US and CA, a few pixels of line height, and breakpoint compromises.

## 7. Gotchas when driving the browser

- Use the Claude in Chrome tools and open the builder in a **new tab**. The builder can be slow to load; re-navigate if the tab ends up somewhere else. Chrome extension pages (`chrome-extension://`) cannot be opened from the tools.
- The JavaScript tool blocks output that looks like URLs, cookies or query strings and times out after about 45 seconds. Return numbers, class lists and short text, in small steps. If a result is blocked, ask for something narrower (for example lengths, counts or an element's class list). Don't encode or alter the output to get past the filter.
- Builder items live in the browser's `localStorage` (`bp.projects`, `bp.project.<id>`, `bp.settings`, `bp.lastProject`) for that one web address, with the site CSS in IndexedDB. The open page autosaves its in-memory item over storage, so to edit storage directly, do it from a neutral page on the same origin (for example the tool's landing page), not from the open builder.
- **Another open builder tab or session on the same address can overwrite your items.** If an item reverts, close the other tabs and re-apply. Tell the user if it happened.
- `contentBuilders.load` saves in the user's browser. Name test items clearly (they were "Review …") and delete them afterwards. Take a backup copy of the user's settings and items before changing them, and restore the viewport settings you changed.
- Never click a "Delete" or "Remove" you aren't sure about. In Sitecore, deleting removes the whole item; use My Toolbar › Remove for one version.
- Do not commit unless asked.
