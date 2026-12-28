// A starting build that mirrors the Exceed Mints 3-Pack "About this Product" section, with stand-in images.
import { createRoot, addChild } from "./tree.js";
import { SLOT_KEYS } from "./components.js";

const CDN = "https://cdnsc1.melaleuca.com/na/images/aboutthisproduct/healthy-foods-and-drinks/new-exceed-mints/";

const strip = `<div class="py-24 px-10 md:px-30 xl:px-70 text-center" style="background-color: rgb(10, 103, 70);"><h2 class="font-bold text-xl text-white">NEW LOOK AND FORMULA</h2></div>`;

const keepFresh = `<div class="text-left text-base md:text-lg lg:text-xl px-10 md:py-30 md:px-30 lg:pt-20 lg:pb-50 lg:px-30 xl:pt-30 xl:pb-60 xl:pl-60 xl:pr-44"><h2 class="text-2xl-2 md:text-4xl-2 lg:text-5xl pb-10 md:pb-20 lg:-mr-50 xl:mr-0 font-bold">Keep Freshness Close</h2><p class="pb-20">After your morning coffee. On your way into a meeting. After lunch. Before getting a little closer to someone. Sometimes you just want to feel a little fresher—and Exceed Mints make it easy.</p><p class="pb-20">These naturally flavored, sugar-free breath-freshening mints deliver a satisfying burst of fresh flavor whenever you want it, with 30% fewer calories than sugared mints. And they’re packaged in an attractive, recyclable tin that slips easily into your pocket, purse, desk drawer, or car console. Keep one wherever life takes you, and a quick refresh is always close at hand.</p><p class="font-bold">Sugar-free. Naturally flavored. Ready when you are.</p></div>`;

const benefit = (text) => `<div class="text-base text-center pt-10 px-30"><p>${text}</p></div>`;
const flavor = (name, text) => `<div class="text-base md:text-lg text-center pt-10 px-20"><p class="font-bold pb-10">${name}</p><p>${text}</p></div>`;

export function sampleTree() {
  const root = createRoot();
  // The Exceed Mints page does wrap its blocks in a Width Control Container, so the example keeps one.
  const wc = addChild(root, root.id, SLOT_KEYS.page, "widthControl").id;

  const heading = addChild(root, wc, SLOT_KEYS.widthControl, "richtext");
  heading.fields.description = strip;

  const cb = addChild(root, wc, SLOT_KEYS.widthControl, "cb1");
  Object.assign(cb.params, { layoutGrid: "50-50", mobileSwap: true, removeDefaultPadding: true, removeVerticalPadding: true });
  addChild(root, cb.id, SLOT_KEYS.cbLeft, "cbRte").fields.description = keepFresh;
  Object.assign(addChild(root, cb.id, SLOT_KEYS.cbRight, "cbImage").fields, { image: CDN + "header-mints-01-enus.jpg", mobileImage: CDN + "header-mints-01-mobile-enus.jpg", alt: "exceed mints" });

  const b1 = addChild(root, wc, SLOT_KEYS.widthControl, "benefits");
  b1.params.hideHeader = true;
  b1.wrapper.background = "rgb(246, 247, 248)";
  for (const [alt, icon, text] of [
    ["tooth icon", "icon-mint-01-enus.png", "Enjoy guilt-free freshness. Our sugar-free mints provide delicious flavor and fresh breath anytime."],
    ["clock icon", "icon-mint-02-enus.png", "Experience refreshment that lasts with a long-lasting flavor that freshens breath."],
    ["plant sprig icon", "icon-mint-03-enus.png", "Savor natural flavors for a refreshing taste. Each mint provides a clean and satisfying experience."],
  ]) {
    const item = addChild(root, b1.id, SLOT_KEYS.benefit, "benefitItem");
    item.fields.alt = alt;
    item.fields.image = CDN + icon;
    Object.assign(item.fields, { imageWidth: "80", imageHeight: "80" });
    item.fields.description = benefit(text);
  }

  const b2 = addChild(root, wc, SLOT_KEYS.widthControl, "benefits");
  b2.wrapper.className = "mb-10 lg:mb-20";
  b2.fields.formattedTitle = `<h1 class="text-2xl md:text-4xl font-light">Find Your <span class="font-bold">Favorite Flavor</span></h1><p class="text-base md:text-xl px-10">Choose from crisp Peppermint, cool Wintergreen, or bold Cinnamon for freshness that fits every preference.</p>`;
  for (const [name, file, text] of [
    ["PEPPERMINT", "60281-mint-01-enus.png", "A crisp burst of peppermint delivers refreshing flavor and fresh breath with every mint."],
    ["WINTERGREEN", "60282-mint-01-enus.png", "Enjoy the cool, clean taste of wintergreen for long-lasting freshness anytime."],
    ["CINNAMON", "60283-mint-01-enus.png", "Bold cinnamon flavor provides a pleasantly warm finish and refreshing breath."],
  ]) {
    const item = addChild(root, b2.id, SLOT_KEYS.benefit, "benefitItem");
    item.fields.alt = name.toLowerCase() + " exceed mints";
    item.fields.image = CDN + file;
    Object.assign(item.fields, { imageWidth: "200", imageHeight: "125" });
    item.fields.description = flavor(name, text);
  }

  const banner = addChild(root, wc, SLOT_KEYS.widthControl, "fullWidthBanner");
  Object.assign(banner.fields, {
    image: CDN + "banner-bundle-01-enus.jpg",
    mobileImage: CDN + "banner-bundle-01-mobile-enus.jpg",
    alt: "complete oral care bundle",
    body: `<div><div class="md:text-center md:pl-100 lg:pl-50 xl:pl-0"><h1 class="font-light text-2xl md:text-3xl xl:text-4xl md:-mr-30 lg:mr-0 pb-5 md:pb-10">An Ultimate Bundle to Help You <span class="xs:block font-bold">Balance Your Oral Health</span></h1><p class="text-base">Shop the Complete Oral Care Bundle ❯</p></div></div>`,
  });
  Object.assign(banner.params, { blockHeight: "Medium (272px)", size: "SM", horizontalAlignment: "Right", verticalAlignment: "Middle", mobileStack: true, rowClasses: "pt-24" });
  return root;
}
