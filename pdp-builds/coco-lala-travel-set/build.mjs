// Coco & Lala 3-in-1 Pet Travel Set (SKU 11559), About this Product. Design: "40 Detail Page - Mobile - 4" and "41 Detail Page - 4".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// The Pet Care list and bundle block are shared by every Coco & Lala page: see ../coco-lala-shared.mjs.
// This page has no icon strip. The design marks the bottle size "US 32 fl.oz. / CA 960 mL"; CA has no PDP (text-only long descriptions), so this is the US text.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, BLUE, SLOT_KEYS, createBuild, petCare, bundle, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// 1. Ready for Wherever "Let's Go" Takes You: text left, photo right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo goes above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-70 xl:pb-70 xl:pl-40 xl:pr-30">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-light">Ready for</span> <span class="font-bold">Wherever “Let’s Go” Takes You</span></h2>
<p class="pb-20">The funny thing about leaving home with a pet is that they don’t pack their own stuff.</p>
<p>The Coco &amp; Lala 3-in-1 Pet Travel Set makes getting out together easier by keeping pet essentials ready for the adventures ahead. From an afternoon at the park to a weekend away, it’s designed for pet people who know that a little preparation leaves more time for the good part: exploring together!</p>
</div>` } });
add(hero.id, SLOT_KEYS.cbRight, "cbImage", { fields: { image: CDN + "header-11559--en-us.jpg", mobileImage: CDN + "header-11559-mobile--en-us.jpg", alt: "A man standing at his front door holding a leash and a Coco & Lala water bottle, with a golden retriever beside him" }, params: { useHiddenInsteadOfOpacity: true } });

// 2. On-the-Go Pet Travel Essential: photo left, numbered list right on light blue. The photo is a picture at every width, not a background.
const step = (n, html) => `<div class="flex items-start pb-10"><span class="flex flex-none items-center justify-center w-30 h-30 mr-12 rounded-full border border-solid border-black bg-white text-base leading-none">${n}</span><p>${html}</p></div>`;
const essential = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BLUE } });
add(essential.id, SLOT_KEYS.cbLeft, "cbImage", {
  fields: { image: CDN + "benefit-11559--en-us.jpg", mobileImage: CDN + "benefit-11559-mobile--en-us.jpg", alt: "A hand pouring water from a Coco & Lala bottle into the travel set's water bowl, next to the food bowl" },
  params: { noDesktopImage: true },
});
add(essential.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-lg px-10 py-20 md:py-30 md:px-30 lg:px-30 xl:pt-30 xl:pb-30 xl:pl-40 xl:pr-40">
<h2 class="text-2xl md:text-3xl xl:text-4xl xl:leading-tight font-bold pb-10 md:pb-20">On-the-Go Pet Travel Essential</h2>
<p class="pb-20">The Coco &amp; Lala 3-in-1 Pet Travel Set includes everything you need for an afternoon out with your pet.</p>
${step(1, "32 fl.oz. Water Bottle: Perfect for on-the-go pet hydration.")}
${step(2, "Stainless Steel Water Bowl: Keep your pet hydrated with the detachable water bowl.")}
${step(3, "Stainless Steel Food Bowl: Need to fuel up? Stop for a snack with the detachable food bowl.")}
<p class="pl-40"><span class="font-bold">Travel Set Care:</span> Hand wash recommended or cleaning with a soft brush. Do not microwave containers.</p>
</div>` } });

// 3. Give Your Best Friend the Best Pet Care (shared), 4. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala 3-in-1 Pet Travel Set", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
