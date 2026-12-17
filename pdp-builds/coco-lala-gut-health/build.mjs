// Coco & Lala Gut Health Soft Chews (SKU 60291), About this Product. Design: "00 Detail Page - Mobile - 1" and "01 Detail Page - 1".
//   node build.mjs   ->  build.json (open it with Import file in the PDP Builder) and output.html (the long description markup)
// Images come from R2 (…/na/images/aboutthisproduct/pets/Coco And Lala/) and always go in a component's image fields, never in a description's HTML.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRoot, addChild, walk } from "../../extension/pdp-builder/tree.js";
import { SLOT_KEYS } from "../../extension/pdp-builder/components.js";
import { exportHtml } from "../../extension/pdp-builder/render.js";

const here = dirname(fileURLToPath(import.meta.url));
const CDN = "https://cdnsc1.melaleuca.com/na/images/aboutthisproduct/pets/Coco%20And%20Lala/";
const BLUE = "rgb(186, 222, 231)";
const BEIGE = "rgb(226, 223, 217)";

const root = createRoot();
const wc = root.id;
const add = (parent, slot, type, init = {}) => {
  const n = addChild(root, parent, slot, type);
  Object.assign(n.fields, init.fields);
  Object.assign(n.params, init.params);
  if (init.wrapper) Object.assign(n.wrapper, init.wrapper);
  return n;
};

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

// 2. Four reassurance points on a light blue band (stacked on mobile, four across from md).
const points = add(wc, SLOT_KEYS.widthControl, "benefits", { params: { columns: "4", hideHeader: true, wrapperBackground: BLUE } });
for (const [alt, icon, text] of [
  ["Stethoscope with a paw print", "icon-01--en-us.png", "Veterinarian Formulated"],
  ["Dropper with a slash through it", "icon-02--en-us.png", "No Artificial Colors or Dyes"],
  ["Flask with a slash through it", "icon-03--en-us.png", "No Artificial Flavors"],
  ["Mortar and pestle", "icon-04--en-us.png", "Science-Backed Formula"],
]) {
  add(points.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image: CDN + icon, imageWidth: "80", imageHeight: "80", description: `<div class="text-base text-center pt-10 px-10 pb-10"><p>${text}</p></div>` } });
}

// 3. Four Types of Support: photo left, text right on beige. The photo is a picture at every width, not a background.
const types = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BEIGE } });
add(types.id, SLOT_KEYS.cbLeft, "cbImage", {
  fields: { image: CDN + "benefit-60291--en-us.jpg", mobileImage: CDN + "benefit-60291-mobile--en-us.jpg", alt: "A hand dropping a soft chew into an open Coco & Lala Gut Health Soft Chews pouch" },
  params: { noDesktopImage: true },
});
add(types.id, SLOT_KEYS.cbRight, "cbRte", { fields: { description: `<div class="text-left text-base xl:text-lg px-10 py-20 md:py-30 md:px-30 lg:px-30 xl:pt-30 xl:pb-40 xl:pl-40 xl:pr-40">
<h2 class="text-2xl md:text-3xl xl:text-4xl xl:leading-tight pb-10"><span class="font-bold">Four Types of Support.</span><br><span class="font-light">One Daily Chew.</span></h2>
<p class="pb-10"><span class="font-bold">PREBIOTIC FIBER (TAPIOCA RESISTANT DEXTRIN):</span> A soluble fiber that feeds beneficial microorganisms in the gut, helping support a healthy intestinal environment.</p>
<p class="pb-10"><span class="font-bold">PROBIOTIC (BACILLUS COAGULANS):</span> A beneficial bacterium that helps support digestive health, microbial balance, and healthy stool quality.</p>
<p class="pb-10"><span class="font-bold">POSTBIOTIC (OAT FERMENTATE):</span> Provides beneficial compounds from fermentation that support the intestinal environment and help it function properly.</p>
<p><span class="font-bold">PROPRIETARY MICROBIOTA ACCESS SUPPORT BLEND:</span> A blend of enzymes that helps make nutrients in the chew more available to the gut microbiome.</p>
</div>` } });

// 4. Give Your Best Friend the Best Pet Care: three products, each linking to its product page (links are set in Sitecore).
const care = add(wc, SLOT_KEYS.widthControl, "benefits", {
  fields: { formattedTitle: `<h2 class="text-2xl md:text-4xl leading-tight font-light pt-20 pb-10">Give Your Best Friend <span class="font-bold">the Best Pet Care</span></h2>` },
  params: { columns: "3" },
});
for (const [alt, image, title, text] of [
  ["Coco & Lala Gut Health Soft Chews pouch with chews on a plate", CDN + "glamour-60291--en-us.jpg", "Gut Health Soft Chews", "For dogs. Support healthy digestion and normal bowel function with a unique 4-in-1 solution."],
  ["Coco & Lala Hip & Joint Soft Chews pouch with bacon on a plate", CDN + "glamour-60292--en-us.jpg", "Hip &amp; Joint Soft Chews", "For dogs. Support mobility, flexibility, and healthy joints for your active pet."],
  ["Coco & Lala Advanced Skin Support bottle", CDN + "glamour-60293--en-us.jpg", "Advanced Skin Support", "For dogs and cats. Support normal skin health and moisture content."],
]) {
  add(care.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image, description: `<div class="text-left text-base xl:text-lg pt-10 px-10 pb-20"><p class="font-bold uppercase pb-5"><a href="#">${title} ❯</a></p><p>${text}</p></div>` } });
}

// 5. Look Good, Feel Good: the Complete Pet Bundle. Text on a light blue panel beside a photo (a 50/50 content block); the photo goes
// above the text on mobile. The logo sits in the text (see below).
const bundle = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BLUE } });
// EXCEPTION to the image-field rule: two components in one CB1 column sit side by side (the column is a flex row), so a logo
// image component cannot stack above the text. The logo is a <picture> (desktop + mobile files) at the top of the RTE instead.
const LOGO = `<picture><source media="(min-width: 768px)" srcset="${CDN}upsell-pet-logo--en-us.png"><img src="${CDN}upsell-pet-logo-mobile--en-us.png" alt="Coco &amp; Lala" class="mx-auto pb-10" style="width: 228px; max-width: 100%;"></picture>`;
add(bundle.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-center text-base px-20 py-20 md:px-30 xl:px-60 xl:pt-70 xl:pb-50">${LOGO}<h2 class="font-light text-2xl md:text-3xl xl:text-4xl pb-5">Look Good, <span class="font-bold">Feel Good</span></h2><p>Grab all three Coco &amp; Lala supplements plus one of each accessory and save 10% on the <a href="#">Complete Pet Bundle ❯</a></p></div>` } });
add(bundle.id, SLOT_KEYS.cbRight, "cbImage", {
  fields: { image: CDN + "upsell-pet-group--en-us.jpg", mobileImage: CDN + "upsell-pet-group-mobile--en-us.jpg", alt: "Coco & Lala bottle, pouches, supplements and bandanas" },
  params: { noDesktopImage: true },
});

// Images belong in a component's image fields. Fail the build if one was typed into a text field instead.
walk(root, (n) => {
  for (const [k, v] of Object.entries(n.fields)) if (/<img/i.test(String(v).replace(LOGO, ""))) throw new Error(`${n.type}.${k} has an <img> in its text; use an image field`);
});

const build = { kind: "pdp-build", version: 1, name: "Coco & Lala Gut Health Soft Chews", tree: root, themes: { selected: [], custom: "" } };
writeFileSync(join(here, "build.json"), JSON.stringify(build, null, 2));
writeFileSync(join(here, "output.html"), exportHtml(root) + "\n");

console.log("wrote build.json and output.html");
