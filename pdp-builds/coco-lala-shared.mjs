// Parts of the Coco & Lala PDPs that are identical on every product page. In Sitecore these become shared components
// (one item reused by each product), so they are defined once here and each product's build.mjs calls them.
//   iconStrip()  the four reassurance points on the blue band
//   petCare()    "Give Your Best Friend the Best Pet Care", the three product links
//   bundle()     "Look Good, Feel Good", the Complete Pet Bundle
// Images come from R2 (…/na/images/aboutthisproduct/pets/Coco And Lala/) and always go in a component's image fields,
// never in a description's HTML (the one exception, the bundle logo, is explained in bundle()).
import { createRoot, addChild, walk } from "../extension/pdp-builder/tree.js";
import { SLOT_KEYS } from "../extension/pdp-builder/components.js";

export const CDN = "https://cdnsc1.melaleuca.com/na/images/aboutthisproduct/pets/Coco%20And%20Lala/";
export const BLUE = "rgb(186, 222, 231)";
export const BEIGE = "rgb(226, 223, 217)";
export { SLOT_KEYS };

/** A new build: the Width Control Container with an add() helper for placing components in it. */
export function createBuild() {
  const root = createRoot();
  const add = (parent, slot, type, init = {}) => {
    const n = addChild(root, parent, slot, type);
    Object.assign(n.fields, init.fields);
    Object.assign(n.params, init.params);
    if (init.wrapper) Object.assign(n.wrapper, init.wrapper);
    return n;
  };
  return { root, wc: root.id, add };
}

/** Four reassurance points on a light blue band (stacked on mobile, four across from md). skip: icon files to leave out (a page with fewer claims). */
export function iconStrip({ add, wc }, { skip = [] } = {}) {
  const icons = [
    ["Stethoscope with a paw print", "icon-01--en-us.png", "Veterinarian Formulated"],
    ["Dropper with a slash through it", "icon-02--en-us.png", "No Artificial Colors or Dyes"],
    ["Flask with a slash through it", "icon-03--en-us.png", "No Artificial Flavors"],
    ["Mortar and pestle", "icon-04--en-us.png", "Science-Backed Formula"],
  ].filter(([, icon]) => !skip.includes(icon));
  const points = add(wc, SLOT_KEYS.widthControl, "benefits", { params: { columns: String(icons.length), hideHeader: true, wrapperBackground: BLUE } });
  for (const [alt, icon, text] of icons) {
    add(points.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image: CDN + icon, imageWidth: "80", imageHeight: "80", description: `<div class="text-base leading-tight text-center pt-10 px-10 pb-10"><p>${text}</p></div>` } });
  }
  return points;
}

/** Give Your Best Friend the Best Pet Care: three products, each linking to its product page (links are set in Sitecore). */
export function petCare({ add, wc }) {
  const care = add(wc, SLOT_KEYS.widthControl, "benefits", {
    fields: { formattedTitle: `<h2 class="text-2xl md:text-4xl leading-tight font-light pt-20 pb-10">Give Your Best Friend <span class="font-bold">the Best Pet Care</span></h2>` },
    params: { columns: "3" },
  });
  for (const [alt, image, title, text] of [
    ["Coco & Lala Gut Health Soft Chews pouch with chews on a plate", CDN + "glamour-60291--en-us.jpg", "Gut Health Soft Chews", "For dogs. Support healthy digestion and normal bowel function with a unique 4-in-1 solution."],
    ["Coco & Lala Hip & Joint Soft Chews pouch with bacon on a plate", CDN + "glamour-60292--en-us.jpg", "Hip &amp; Joint Soft Chews", "For dogs. Support mobility, flexibility, and healthy joints for your active pet."],
    ["Coco & Lala Advanced Skin Support bottle", CDN + "glamour-60293--en-us.jpg", "Advanced Skin Support", "For dogs and cats. Support normal skin health and moisture content."],
  ]) {
    add(care.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image, description: `<div class="text-left text-base leading-tight xl:text-lg pt-10 px-10 pb-20"><p class="font-bold uppercase pb-5"><a href="#">${title} ❯</a></p><p>${text}</p></div>` } });
  }
  return care;
}

// EXCEPTION to the image-field rule: two components in one CB1 column sit side by side (the column is a flex row), so a logo
// image component cannot stack above the text. The logo is a <picture> (desktop + mobile files) at the top of the RTE instead.
export const LOGO = `<picture><source media="(min-width: 768px)" srcset="${CDN}upsell-pet-logo--en-us.png"><img src="${CDN}upsell-pet-logo-mobile--en-us.png" alt="Coco &amp; Lala" class="mx-auto pb-10" style="width: 228px; max-width: 100%;"></picture>`;

/** Look Good, Feel Good: the Complete Pet Bundle. Text on a light blue panel beside a photo; the photo goes above the text on mobile. */
export function bundle({ add, wc }) {
  const b = add(wc, SLOT_KEYS.widthControl, "cb1", { params: { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true, wrapperBackground: BLUE } });
  add(b.id, SLOT_KEYS.cbLeft, "cbRte", { fields: { description: `<div class="text-center text-base px-20 py-20 md:px-30 xl:px-60 xl:pt-70 xl:pb-50">${LOGO}<h2 class="font-light text-2xl md:text-3xl xl:text-4xl pb-5">Look Good, <span class="font-bold">Feel Good</span></h2><p>Grab all three Coco &amp; Lala supplements plus one of each accessory and save 10% on the <a href="#">Complete Pet Bundle ❯</a></p></div>` } });
  add(b.id, SLOT_KEYS.cbRight, "cbImage", {
    fields: { image: CDN + "upsell-pet-group--en-us.jpg", mobileImage: CDN + "upsell-pet-group-mobile--en-us.jpg", alt: "Coco & Lala bottle, pouches, supplements and bandanas" },
    params: { noDesktopImage: true },
  });
  return b;
}

/** Images belong in a component's image fields. Fails the build if one was typed into a text field instead (the bundle logo is allowed). */
export function guardImages(root) {
  walk(root, (n) => {
    for (const [k, v] of Object.entries(n.fields)) if (/<img/i.test(String(v).replace(LOGO, ""))) throw new Error(`${n.type}.${k} has an <img> in its text; use an image field`);
  });
}

/**
 * What's Included in This Bundle: products in a 2-column Preferred list (image left, text right). The "Benefit List Enhancement with
 * IMG Background" brand theme must be selected on the PDP item: it gives the images their rounded grey tile.
 * items: [alt, image file name, title (HTML), text]
 */
export function includedList({ add, wc }, items) {
  const list = add(wc, SLOT_KEYS.widthControl, "benefits", {
    fields: { formattedTitle: `<h2 class="text-2xl md:text-4xl leading-tight font-bold text-center pt-20 pb-10">What’s Included in This Bundle</h2>` },
    params: { columns: "2", preferred: true },
  });
  for (const [alt, file, title, text] of items) {
    add(list.id, SLOT_KEYS.benefit, "benefitItem", { fields: { alt, image: CDN + file, imageWidth: "180", imageHeight: "180", description: `<div class="text-left text-base leading-tight xl:text-lg pt-10 px-10 pb-20"><p class="font-bold uppercase pb-5">${title}</p><p>${text}</p></div>` } });
  }
  return list;
}

/** The two products a 2-Pack and the Complete Pet Wellness Bundle both list. */
export const INCLUDED_GUT = ["Coco & Lala Gut Health Soft Chews pouch", "60291h-01-enus.png", "Coco &amp; Lala Gut Health Soft Chews", "Daily gut support for dogs with prebiotics, probiotics, and postbiotics to help support proper digestive function, normal bowel health and stool consistency, and immune system function."];
export const INCLUDED_HIP = ["Coco & Lala Hip & Joint Soft Chews pouch", "60292h-01-enus.png", "Coco &amp; Lala Hip &amp; Joint Soft Chews", "Daily joint support for dogs of all sizes. Formulated to help maintain cartilage and connective tissue while supporting mobility, flexibility, and normal recovery from exercise."];
