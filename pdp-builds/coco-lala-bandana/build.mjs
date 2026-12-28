// Coco & Lala Pet Bandana (SKU 11560), About this Product. Design: "50 Detail Page - Mobile - 11" and "51 Detail Page - 11".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// The Pet Care list and bundle block are shared by every Coco & Lala page: see ../coco-lala-shared.mjs.
// This page has no icon strip. (CA has no PDP: text-only long descriptions, so these builds are US.)
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportHtml } from "../../extension/pdp-builder/render.js";
import { CDN, BEIGE, SLOT_KEYS, createBuild, petCare, bundle, guardImages } from "../coco-lala-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const b = createBuild();
const { root, wc, add } = b;

// 1. A Little Style Goes a Long Way: text left, photo right (the photo is the block's background from md up, as on the Elevate page); on mobile the photo goes above the text.
const hero = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true } });
add(hero.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-xl px-10 py-20 md:py-30 md:px-30 lg:pt-20 lg:pb-30 lg:px-30 xl:pt-40 xl:pb-40 xl:pl-40 xl:pr-30">
<h2 class="text-2xl-2 md:text-3xl lg:text-4xl xl:text-5xl xl:leading-tight pb-10 md:pb-20"><span class="font-bold">A Little Style</span> <span class="font-light">Goes a Long Way</span></h2>
<p class="pb-20">Some pets announce themselves with a bark. Some with a meow. Some simply walk into a room and act like they own the place.</p>
<p class="pb-20">The Coco &amp; Lala Pet Bandana gives your favorite companion one more way to show off the personality you already know and love. Whether they’re headed around the block, going out for an adventure, or assuming their usual position as the center of attention, it adds a little Coco &amp; Lala style to life!</p>
<p>Because when you’re this lovable, accessorizing accordingly only seems reasonable.</p>
</div>` } });
add(hero.id, SLOT_KEYS.cbRight, "cbImage", { fields: { image: CDN + "header-11560--en-us.jpg", mobileImage: CDN + "header-11560-mobile--en-us.jpg", alt: "A boy offering a treat to a bulldog wearing a Coco & Lala bandana while a girl looks on" }, params: { useHiddenInsteadOfOpacity: true } });

// 2. Add a little Coco & Lala Style to Life: two captioned photos side by side on beige (a 2-column list: image above its caption, like the Pet Care list).
const style = add(wc, SLOT_KEYS.widthControl, "benefits", {
  fields: { formattedTitle: `<h2 class="text-2xl md:text-4xl leading-tight font-light text-center pt-20 pb-10"><span class="font-bold">Add a little Coco &amp; Lala</span> Style to Life</h2>` },
  params: { columns: "2", wrapperBackground: BEIGE },
});
for (const [alt, image, caption] of [
  ["Two folded Coco & Lala bandanas on a wood surface", CDN + "benefit-11560-01--en-us.jpg", "Available in Small/Medium and Medium/Large"],
  ["Close-up of the bandana's bone and paw print pattern with the Coco & Lala tag", CDN + "benefit-11560-02--en-us.jpg", "A fun pattern you and your pet are sure to love"],
]) {
  add(style.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image, description: `<div class="text-left text-base pt-10 px-10 pb-20"><p class="font-bold uppercase">${caption}</p></div>` } });
}

// 3. Give Your Best Friend the Best Pet Care (shared), 4. Look Good, Feel Good (shared).
petCare(b);
bundle(b);

guardImages(root);

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Pet Bandana", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
