// A starting build that mirrors the top of the US "Featured This Month" category page (December 2026): a full-width banner,
// a row of three linked callouts in a Width Control Container, and a five-across list on a beige band. It is everything above
// the product cards, built from the same components as a product page. Read from the stage page; images are on the live CDN.
import { createRoot, addChild } from "../pdp-builder/tree.js";
import { SLOT_KEYS } from "../pdp-builder/components.js";

const CDN = "https://cdnsc1.melaleuca.com/na/images/product-store/category-landing/featured-this-month/20261201/";

const bannerBody = `<div class="items-center leading-initial md:mb-0 text-gray-150"><div class="text-center mb-0 md:pl-0 md:pr-30 lg:px-0"><h1 class="font-bold leading-base lg:leading-initial"><span class="mb-0 font-light text-4xl lg:text-4xl-2">More Time for</span><br><span class="mb-0 text-5xl">What Matters</span></h1><p class="text-xl pt-8">Spend less time getting ready and more time together. From a sparkling-clean home to delicious bites ready to share, Melaleuca makes holiday prep simple.</p></div></div>`;

const callout = (title, text, cta, href) =>
  `<div class="text-center leading-initial mx-auto px-1"><h3 class="font-bold text-2xl lg:text-xl xl:text-2xl pb-8">${title}</h3><p class="text-base text-gray-150 leading-tight mx-auto max-w-290">${text}</p><p class="pt-16 leading-tight"><a class="font-bold" href="${href}">${cta} ❯</a></p></div>`;

const idea = (title, text) =>
  `<div class="text-center text-gray-150 -mt-10 max-w-200 mx-auto"><p class="text-lg font-bold">${title}</p><p class="pt-8 leading-tight">${text}</p></div>`;

export function sampleTree() {
  const root = createRoot();

  // 1. The banner, edge to edge, with the spacing wrapper the page puts around it.
  const banner = addChild(root, root.id, SLOT_KEYS.page, "fullWidthBanner");
  Object.assign(banner.fields, {
    image: CDN + "featured-this-month-landing-01-full-enus.jpg",
    tabletImage: CDN + "featured-this-month-landing-01-medium-enus.jpg",
    mobileImage: CDN + "featured-this-month-landing-01-small-enus.jpg",
    alt: "",
    body: bannerBody,
  });
  Object.assign(banner.params, { blockHeight: "Large (380px)", size: "XS", horizontalAlignment: "Left", verticalAlignment: "Middle", mobileStack: true, rowClasses: "pt-24" });
  banner.wrapper.className = "pb-10 lg:pb-20";

  // 2. Three callouts held at 1170px.
  const box = addChild(root, root.id, SLOT_KEYS.page, "widthControl");
  box.params.widthClassOverride = "to-md:px-10 md:py-40";
  const callouts = addChild(root, box.id, SLOT_KEYS.widthControl, "benefits");
  callouts.params.columns = "3";
  callouts.params.wrapperBackground = "rgb(255, 255, 255)";
  for (const [file, alt, title, text, cta, href] of [
    ["gather-benefit-01-enus.jpg", "Cookbook Link", "A Free Cookbook? Sweet.", "Your new favorite recipe is inside!", "Let's Get Baking", "https://online.flippingbook.com/view/672275274/"],
    ["gather-benefit-02-enus.jpg", "Holiday Hosting Guide", "Your Holiday Hosting Guide", "A free guide to create a warm welcome with less stress.", "Make Hosting Easy", "https://cdnsc1.melaleuca.com/na/documents/product-store/featuredthismonth/2026/1201/holiday-hosting-guide-enus.pdf"],
    ["gather-benefit-03-enus.jpg", "Wellness-Inspired Mocktails &amp; Desserts", "Sip, Sip, Hooray!", "Nonalcoholic mocktail recipes made for sipping, sharing, and celebrating.", "Download Now and Mix It Up", "https://online.flippingbook.com/view/655150094/"],
  ]) {
    const item = addChild(root, callouts.id, SLOT_KEYS.benefit, "benefitItem");
    Object.assign(item.fields, { image: CDN + file, imageWidth: "370", imageHeight: "230", alt: alt.replace("&amp;", "&"), description: callout(title, text, cta, href) });
  }

  // 3. Five ideas across the full width, on a beige band.
  const ideas = addChild(root, root.id, SLOT_KEYS.page, "benefits");
  ideas.params.columns = "5";
  ideas.params.wrapperBackground = "rgb(247, 242, 238)";
  ideas.fields.formattedTitle = `<h3 class="text-3xl leading-tight max-w-375 mx-auto lg:max-w-full lg:text-4xl lg:leading-normal font-bold">Give Yourself the Gift of Being Present</h3><p class="pt-12 text-base leading-tight text-gray-150 lg:text-xl">Simple ways to make gathering easier and moments together sweeter.</p>`;
  for (const [n, title, text] of [
    ["01", "Freshen Up", "Get guest-ready without the overwhelm."],
    ["02", "Bake Some Memories", "Easy baking favorites for traditions that are just as fun to make as they are to eat."],
    ["03", "Set the Mood", "Create a warm, welcoming space with scents that make home feel extra special."],
    ["04", "Share Something Great", "Get the perfect giftable snacks and treats made for enjoying together."],
    ["05", "Make Cleanup a Breeze", "Because the best gatherings leave memories—and usually a few messes."],
  ]) {
    const item = addChild(root, ideas.id, SLOT_KEYS.benefit, "benefitItem");
    Object.assign(item.fields, { image: CDN + `gather-product-${n}-enus.jpg`, imageWidth: "210", imageHeight: "210", alt: "", description: idea(title, text) });
  }
  return root;
}
