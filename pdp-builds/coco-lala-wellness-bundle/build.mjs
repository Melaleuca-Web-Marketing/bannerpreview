// Coco & Lala Complete Pet Wellness Bundle (SKU 64300), About this Product. Design: "60 Detail Page - Mobile - 12" and "61 Detail Page - 12".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// This page is just the hero and the What's Included list: no icon strip, no Pet Care list, no bundle block.
// The "Benefit List Enhancement with IMG Background" brand theme must be selected on the PDP item (it styles the What's Included images).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, SLOT_KEYS, createBuild, includedList, INCLUDED_GUT, INCLUDED_HIP, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// 1. All-New Pet Favorites in One Convenient Bundle: text left, photo right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo goes above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-50 xl:pb-40 xl:pl-40 xl:pr-30">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-light">All-New Pet Favorites in</span> <span class="font-bold">One Convenient Bundle</span></h2>
<p class="pb-20">You’ll get Gut Health Soft Chews to support healthy digestion, Hip &amp; Joint Soft Chews to help support mobility and an active lifestyle, and Advanced Skin Support to help nourish healthy skin and a beautiful coat.</p>
<p>And because healthy pets have places to go and adventures to enjoy, the bundle also includes the 3-in-1 Pet Travel Set, a convenient companion for outings near and far, plus your choice of Pet Bandana to help them express their personality with style!</p>
</div>` } });
add(hero.id, SLOT_KEYS.cbRight, "cbImage", { fields: { image: CDN + "header-64300--en-us.jpg", mobileImage: CDN + "header-64300-mobile--en-us.jpg", alt: "A man walking a golden retriever on a leash along a path with palm trees, carrying a Coco & Lala water bottle" }, params: { useHiddenInsteadOfOpacity: true } });

// 2. What's Included in This Bundle: five products (shared list; the first two are the same as on the 2-Pack).
includedList(b, [
  INCLUDED_GUT,
  INCLUDED_HIP,
  ["Coco & Lala Advanced Skin Support bottle", "60293h-01-enus.png", "Coco &amp; Lala Advanced Skin Support", "Daily skin support for dogs and cats, featuring salmon oil with EPA and DHA, vitamin E, and astaxanthin to support normal skin health and moisture content—including for pets with sensitive skin."],
  ["Coco & Lala 3-in-1 Pet Travel Set water bottle", "11559h-01-enus.png", "Coco &amp; Lala 3-in-1 Pet Travel Set", "A convenient way to keep your pet’s essentials close and organized for walks, road trips, park days, and adventures together. Includes a water bottle, food bowl, and water bowl."],
  ["Two folded Coco & Lala pet bandanas", "bandana-group-h-01-enus.png", "Your Choice of Coco &amp; Lala Pet Bandana", "A little extra personality for the four-legged family member who already has plenty of it. Available in two sizes."],
]);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Complete Pet Wellness Bundle", tree: root, themes: { selected: ["benefitListImgBg"], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
