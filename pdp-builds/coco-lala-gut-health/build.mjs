// Coco & Lala Gut Health Soft Chews (SKU 60291), About this Product. Design: "00 Detail Page - Mobile - 1" and "01 Detail Page - 1".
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

// 1. A Happier Gut for a Happier Pup: text left, photo right; on mobile the photo goes above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-20 xl:pb-20 xl:pl-60 xl:pr-20">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-bold">A Happier Gut</span> <span class="font-light">for a Happier Pup</span></h2>
<p class="pb-20">Good digestion is an important part of your dog’s everyday wellness!</p>
<p class="pb-20">Coco &amp; Lala Gut Health Soft Chews take a comprehensive 4-in-1 approach to digestive support. Prebiotic fibers feed the microorganisms in the gut, probiotics add beneficial bacteria to help support normal gut balance, postbiotics support the overall function of the gut, and a proprietary digestive blend enables the microbiome to easily feed on the nutrients in the chew.</p>
<p class="pb-20">With just one tasty, chicken-flavored soft chew a day, you can help support your dog’s proper digestive function, normal bowel health and stool consistency, and immune system function.</p>
<p>It’s a simple addition to your dog’s daily wellness routine.</p>
</div>` } });
add(hero.id, SLOT_KEYS.cbRight, "cbImage", { fields: { image: CDN + "header-60291--en-us.jpg", mobileImage: CDN + "header-60291-mobile--en-us.jpg", alt: "A woman kneeling on the floor smiling at her black dog" }, params: { useHiddenInsteadOfOpacity: true } });

// 2. Four reassurance points (shared).
iconStrip(b);

// 3. Four Types of Support: photo left, text right on beige. The photo is a picture at every width, not a background.
const types = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BEIGE } });
add(types.id, SLOT_KEYS.cbLeft, "cbImage", {
  fields: { image: CDN + "benefit-60291--en-us.jpg", mobileImage: CDN + "benefit-60291-mobile--en-us.jpg", alt: "A hand dropping a soft chew into an open Coco & Lala Gut Health Soft Chews pouch" },
  params: { noDesktopImage: true },
});
add(types.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-lg px-10 py-20 md:py-30 md:px-30 lg:px-30 xl:pt-30 xl:pb-30 xl:pl-40 xl:pr-40">
<h2 class="text-2xl md:text-3xl xl:text-4xl xl:leading-tight pb-10"><span class="font-bold">Four Types of Support.</span><br><span class="font-light">One Daily Chew.</span></h2>
<p class="pb-10"><span class="font-bold">PREBIOTIC FIBER (TAPIOCA RESISTANT DEXTRIN):</span> A soluble fiber that feeds beneficial microorganisms in the gut, helping support a healthy intestinal environment.</p>
<p class="pb-10"><span class="font-bold">PROBIOTIC (BACILLUS COAGULANS):</span> A beneficial bacterium that helps support digestive health, microbial balance, and healthy stool quality.</p>
<p class="pb-10"><span class="font-bold">POSTBIOTIC (OAT FERMENTATE):</span> Provides beneficial compounds from fermentation that support the intestinal environment and help it function properly.</p>
<p><span class="font-bold">PROPRIETARY MICROBIOTA ACCESS SUPPORT BLEND:</span> A blend of enzymes that helps make nutrients in the chew more available to the gut microbiome.</p>
</div>` } });

// 4. Give Your Best Friend the Best Pet Care (shared), 5. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Gut Health Soft Chews", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
