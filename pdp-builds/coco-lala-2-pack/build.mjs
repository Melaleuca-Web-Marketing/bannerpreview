// Coco & Lala Soft Chews 2-Pack (SKU 63908), About this Product. Design: "20 Detail Page - Mobile - 13" and "21 Detail Page - 13".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// The icon strip, Pet Care list and bundle block are shared by every Coco & Lala page: see ../coco-lala-shared.mjs.
// The "Benefit List Enhancement with IMG Background" brand theme must be selected on the PDP item (it styles the What's Included images).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, SLOT_KEYS, createBuild, iconStrip, includedList, INCLUDED_GUT, INCLUDED_HIP, petCare, bundle, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// The Mix and Match photo (woman holding a bottle, small dog) is NOT in R2 yet: set these when design uploads it. Left empty they export as IMAGE_URL_HERE.
const HERO = { image: "", mobileImage: "" }; // e.g. CDN + "header-63908--en-us.jpg" and CDN + "header-63908-mobile--en-us.jpg"

// 1. Mix and Match: photo left, text right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo is above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbImage", { fields: { ...HERO, alt: "A woman holding a bottle while a small dog looks up at her" }, params: { useHiddenInsteadOfOpacity: true } });
add(hero.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-40 xl:pb-40 xl:pl-10 xl:pr-20">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-bold">Mix and Match</span> <span class="font-light">Your Pet’s Favorite Soft Chews</span></h2>
<p class="pb-20">There’s always another walk to take, another box to explore, and another perfectly good reason to spin circles in the living room.</p>
<p>Help your pet stay ready for the everyday adventures they love with two packs of Coco &amp; Lala Hip &amp; Joint Soft Chews or two packs of Coco &amp; Lala Gut Health Soft Chews—you can also choose one pack of each!</p>
</div>` } });

// 2. Four reassurance points (shared).
iconStrip(b);

// 3. What's Included in This Bundle (shared list; needs the IMG Background brand theme).
includedList(b, [INCLUDED_GUT, INCLUDED_HIP]);

// 4. Give Your Best Friend the Best Pet Care (shared), 5. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Soft Chews 2-Pack", tree: root, themes: { selected: ["benefitListImgBg"], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
