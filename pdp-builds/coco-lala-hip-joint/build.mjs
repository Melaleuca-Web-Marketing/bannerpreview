// Coco & Lala Hip & Joint Soft Chews (SKU 60292), About this Product. Design: "10 Detail Page - Mobile - 2" and "11 Detail Page - 2".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// The icon strip, Pet Care list and bundle block are shared by every Coco & Lala page: see ../coco-lala-shared.mjs.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, BEIGE, SLOT_KEYS, createBuild, iconStrip, petCare, bundle, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// 1. Keep Them Moving: photo left, text right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo is above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbImage", { fields: { image: CDN + "header-60292--en-us.jpg", mobileImage: CDN + "header-60292-mobile--en-us.jpg", alt: "A couple walking two dogs on leashes in front of their home" }, params: { useHiddenInsteadOfOpacity: true } });
add(hero.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-40 xl:pb-40 xl:pl-10 xl:pr-20">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-bold">Keep Them Moving</span><br><span class="font-light">Toward What They Love</span></h2>
<p class="pb-20">More walks. More play. More time doing the things they love!</p>
<p class="pb-20">Healthy joints help dogs stay mobile and active through every stage of life. That’s why joint support matters for dogs of all activity levels, not just seniors.</p>
<p class="pb-20">Coco &amp; Lala Hip &amp; Joint Soft Chews combine green-lipped mussel, MSM, <em>Boswellia serrata</em> extract, and undenatured type II collagen to help maintain cartilage and connective tissue, support mobility and flexibility, and help relieve occasional stiffness from regular exercise.</p>
<p>One bacon-flavored soft chew a day makes joint support a simple part of your dog’s routine.</p>
</div>` } });

// 2. Four reassurance points (shared).
iconStrip(b);

// 3. Daily Joint Support: photo left, text right on beige. The photo is a picture at every width, not a background.
const support = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BEIGE } });
add(support.id, SLOT_KEYS.cbLeft, "cbImage", {
  fields: { image: CDN + "benefit-60292--en-us.jpg", mobileImage: CDN + "benefit-60292-mobile--en-us.jpg", alt: "A hand dropping a soft chew from an open Coco & Lala Hip & Joint Soft Chews pouch" },
  params: { noDesktopImage: true },
});
add(support.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-lg px-10 py-20 md:py-30 md:px-30 lg:px-30 xl:pt-30 xl:pb-30 xl:pl-40 xl:pr-40">
<h2 class="text-2xl md:text-3xl xl:text-4xl xl:leading-tight pb-10"><span class="font-bold">Daily Joint Support.</span><br><span class="font-light">One Simple Chew.</span></h2>
<p class="pb-10"><span class="font-bold">GREEN-LIPPED MUSSEL:</span> A shellfish native to New Zealand that naturally contains omega-3 fatty acids and glycosaminoglycans to support canine joint health and mobility.</p>
<p class="pb-10"><span class="font-bold">MSM:</span> A source of sulfur that supports connective tissue and a healthy joint inflammatory response.</p>
<p class="pb-10"><span class="font-bold">BOSWELLIA SERRATA EXTRACT:</span> Works alongside type II collagen to support a healthy inflammatory response.</p>
<p><span class="font-bold">TYPE II UNDENATURED COLLAGEN:</span> An intact form of type II collagen—the most abundant form of collagen found in joints—that works with the immune system to help support joint health and integrity.</p>
</div>` } });

// 4. Give Your Best Friend the Best Pet Care (shared), 5. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Hip & Joint Soft Chews", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
