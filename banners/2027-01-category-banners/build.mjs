// Regenerates the six January 2027 (US/CA) Cleaning category banners in this folder: node build.mjs
// US 367680. Each .html is a page that loads the live site CSS and the images from the CDN; copy the markup
// between the BANNER START / BANNER END comments into Sitecore (links are added there, so href is "#").
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_STYLESHEETS } from "../../extension/shared/builders/defaults.js";

const here = dirname(fileURLToPath(import.meta.url));
// The images are on the CDN (R2), in this release's folder, under the same file names as the local images/ folder.
const CDN = "https://cdnsc1.melaleuca.com/na/images/product-store/category-landing/banners/2027/0102/";
const LOGO = `${CDN}cat-cleaninglaundry-laundry-ecosenselogoblue-enus.png`;
const img = (id, loc, size = "") => `${CDN}cat-cleaninglaundry-${id}${size}-${loc}.jpg`;

// Markup follows the published category banners (supplements, beauty, cleaning-and-laundry): a fixed-height wrapper that
// centres at md and up, text positioned with per-breakpoint padding (sm:pl-NN md:pl-NN ...), and line breaks made with
// <br> or <span class="block ... mb-0">, not with w-NNN width classes. Type sizes are the design's (Cleaning page 10):
// headline 24/28/34 (text-2xl, sm:text-2xl-2, lg:text-4xl), link 16 (text-base), #004575 headline, #252525 text-gray-150
// on blue, white on green. The site's default line height (leading-initial) is within 1-2px of the design's.
//
// The desktop style (34px headline, 2-line headline, 1-line link, larger logo) starts at lg, as the team tests at
// 320 / 415 / 576 / 768 / 992 / 1210. Positions are padding values tuned so the text block's centre lands on the
// design's centre (the design x scaled to the banner's width) at those widths: within about 5px at every one.
//   mobile: left aligned, -ml-5 (design x = 8)   sm: sm:pl- (+ sm:-mt-3 / sm:pt- to centre it vertically, since
//   -middle only centres from md)   md: md:pl-   lg: lg:pl- (+ lg:pt-8, the design's 8px offset)   xl: xl:pl-
//   (at 992 the tablet art is still showing, so lg's text sits further left than xl's to stay clear of the product)
const wrap = (pos, color, body) => `<div class="md:flex md:items-center md:mb-0 leading-initial" style="height: 112px;"><div class="mb-0 -ml-5 sm:ml-0 sm:text-center ${color} ${pos}">${body}</div></div>`;

const laundryCopy = (pos) => wrap(pos, "text-gray-150", `<img src="${LOGO}" alt="Ecosense" class="hidden sm:block sm:mx-auto sm:mb-8 sm:w-85 lg:w-100"><h2 class="font-light text-2xl sm:text-2xl-2 lg:text-4xl" style="color: rgb(0, 69, 117);">Keep Your Laundry<br><span class="font-bold">Cleaner, Fresher,<span class="sm:block lg:inline mb-0"> Longer</span></span></h2><p class="text-base mb-0">Discover the New and<br class="sm:hidden"> Improved <span class="sm:block lg:inline mb-0">MelaPower&nbsp;❯</span></p>`);

const cleaningCopy = (pos) => wrap(pos, "text-white", `<h2 class="font-light text-2xl sm:text-2xl-2 lg:text-4xl"><span class="font-bold">A Touch of Citrus</span><br class="sm:hidden"> in<br class="hidden sm:inline"> Every Shine</h2><p class="text-base mb-0">Shop Rustic Touch<br class="sm:hidden"> Furniture Polish&nbsp;❯</p>`);

// Text position per banner (US and CA share a value unless the design's positions differ by more than about 8px).
const POS = {
  cleaningAndLaundry: "sm:pl-50 sm:-mt-3 md:pl-44 md:mt-0 lg:pl-44 lg:pt-8 xl:pl-85",
  laundry: "sm:pl-44 sm:-mt-3 md:pl-40 md:mt-0 lg:pl-36 lg:pt-8 xl:pl-80",
  cleaningUs: "sm:pl-25 sm:pt-36 md:pl-20 md:pt-0 lg:pl-64 lg:pt-8 xl:pl-100 xl:ml-36",
  cleaningCa: "sm:pl-25 sm:pt-36 md:pl-20 md:pt-0 lg:pl-64 lg:pt-8 xl:pl-100 xl:ml-64",
};

const banner = (copy, id, loc) => `<a href="#" data-testid="link-fullWidthBanner" class="m-fwBanner -h-sm">
  <div class="m-fwBanner__row -media">
    <picture class="a-genImg">
      <source srcset="${img(id, loc)}" media="(min-width: 1024px)">
      <source srcset="${img(id, loc, "-medium")}" media="(min-width: 576px)">
      <source srcset="${img(id, loc, "-small")}" media="(max-width: 575px)">
      <img src="${img(id, loc)}" alt="" class="a-genImg__img">
    </picture>
  </div>
  <div class="m-fwBanner__row -columns -w-sm -left -middle">
    <div class="m-fwBanner__columns"><div class="m-fwBanner__col -content"><div class="m-fwBanner__rte">
      <div class="m-rte">${copy}</div>
    </div></div></div>
  </div>
</a>`;

const page = (title, markup) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${DEFAULT_STYLESHEETS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}
</head>
<body>
<div style="max-width:1004px"><div class="p-catListing__main"><div class="p-catListing__banner"><div>
<!-- BANNER START -->
${markup}
<!-- BANNER END -->
</div></div></div></div>
</body>
</html>
`;

const builds = [
  ["cleaning-and-laundry-us", "Cleaning & Laundry (US)", laundryCopy(POS.cleaningAndLaundry), "30149", "enus"],
  ["cleaning-and-laundry-ca", "Cleaning & Laundry (CA)", laundryCopy(POS.cleaningAndLaundry), "30149", "enca"],
  ["cleaning-us", "Cleaning (US)", cleaningCopy(POS.cleaningUs), "cleaning", "enus"],
  ["cleaning-ca", "Cleaning (CA)", cleaningCopy(POS.cleaningCa), "cleaning", "enca"],
  ["laundry-us", "Laundry (US)", laundryCopy(POS.laundry), "laundry", "enus"],
  ["laundry-ca", "Laundry (CA)", laundryCopy(POS.laundry), "laundry", "enca"],
];
for (const [file, title, copy, id, loc] of builds) {
  writeFileSync(join(here, `${file}.html`), page(`${title} - January 2027 category banner`, banner(copy, id, loc)));
}
console.log(`wrote ${builds.length} banners`);
