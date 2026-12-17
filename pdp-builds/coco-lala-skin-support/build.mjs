// Coco & Lala Advanced Skin Support (SKU 60293), About this Product. Design: "30 Detail Page - Mobile - 3" and "31 Detail Page - 3".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// The Pet Care list and bundle block are shared by every Coco & Lala page: see ../coco-lala-shared.mjs.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, BEIGE, SLOT_KEYS, createBuild, iconStrip, petCare, bundle, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// 1. Healthy-Looking Coats Start with Healthy Skin: text left, photo right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo goes above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-40 xl:pb-40 xl:pl-40 xl:pr-30">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight font-light pb-10 md:pb-20">Healthy-Looking Coats Start with <span class="font-bold">Healthy Skin</span></h2>
<p class="pb-20">Your pet’s skin does more than support a beautiful coat. It also serves as an important protective barrier.</p>
<p class="pb-20">Coco &amp; Lala Advanced Skin Support combines omega-3 fatty acids from salmon oil with vitamin E and astaxanthin to support normal skin health and moisture content in dogs and cats, including those with sensitive skin.</p>
<p>EPA and DHA provide omega-3 support, while vitamin E and astaxanthin add antioxidant protection. This daily liquid supplement makes targeted skin support a simple addition to your pet’s wellness routine.</p>
</div>` } });
add(hero.id, SLOT_KEYS.cbRight, "cbImage", { fields: { image: CDN + "header-60293--en-us.jpg", mobileImage: CDN + "header-60293-mobile--en-us.jpg", alt: "A woman in a yellow cardigan kneeling to give a small brown dog a supplement" }, params: { useHiddenInsteadOfOpacity: true } });

// 2. Three reassurance points (shared strip, without the veterinarian claim).
iconStrip(b, { skip: ["icon-01--en-us.png"] });

// 3. Daily Skin Support: photo left, text right on beige. The photo is a picture at every width, not a background.
const support = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BEIGE } });
add(support.id, SLOT_KEYS.cbLeft, "cbImage", {
  fields: { image: CDN + "benefit-60293--en-us.jpg", mobileImage: CDN + "benefit-60293-mobile--en-us.jpg", alt: "A spoon of Coco & Lala Advanced Skin Support being filled from the pump bottle" },
  params: { noDesktopImage: true },
});
add(support.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-lg px-10 py-20 md:py-30 md:px-30 lg:px-30 xl:pt-20 xl:pb-20 xl:pl-40 xl:pr-40">
<h2 class="text-2xl md:text-3xl xl:text-4xl xl:leading-tight pb-10"><span class="font-bold">Daily Skin Support,</span><br><span class="font-light">One Pump at a Time</span></h2>
<p class="pb-10"><span class="font-bold">EPA &amp; DHA FROM SALMON OIL:</span> Powerful omega-3 fatty acids that help support normal inflammatory processes, healthy skin, and a soft, healthy-looking coat.</p>
<p class="pb-10"><span class="font-bold">VITAMIN E:</span> A fat-soluble antioxidant that helps protect cells against oxidative stress and complements the omega-3 fatty acids in the formula.</p>
<p class="pb-20"><span class="font-bold">ASTAXANTHIN:</span> A powerful carotenoid antioxidant that provides additional antioxidant support.</p>
<p class="font-bold pb-5">FOR USE IN DOGS AND CATS ONLY. ADMINISTER ORALLY DAILY.</p>
<ul class="list-disc pl-20">
<li>Cats &amp; small dogs (&lt;25 lbs): 1 pump (about 2 mL)</li>
<li>Medium dogs (25–50 lbs): 2 pumps (about 4 mL)</li>
<li>Large dogs (51–75 lbs): 3 pumps (about 6 mL)</li>
<li>Extra-large dogs (&gt;75 lbs): 4 pumps (about 8 mL)</li>
</ul>
</div>` } });

// 4. Give Your Best Friend the Best Pet Care (shared), 5. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Advanced Skin Support", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
