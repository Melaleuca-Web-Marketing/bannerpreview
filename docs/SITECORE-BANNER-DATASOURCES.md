# Building category banner data sources in Sitecore

How the January 2027 Cleaning & Laundry banners were set up as `StaticFullWidthBanner` data source items in Sitecore (the dep2 environment), what each field holds, and the gotchas we hit. Written so the next monthly set can be built the same way.

This covers the **data source items only**. Adding them to the category landing pages (new page versions, without touching live content) is a separate step and has not been done yet.

## Where the items live

```
/sitecore/content/Shared Datasources/NA/Category Banner Ads/<Category>/<year>/<MMDD>/
```

For Cleaning and Laundry that is `…/Cleaning and Laundry/2027/0101/`. Other teams' items can share the folder (for example `FWB - 0101 - MX Show All` and `FWB - 0101 - MX Cleaning`). Leave those alone.

- Template: `/sitecore/templates/Feature/Shared/Banners/StaticFullWidthBanner`
- Naming: `FWB - <MMDD> - <Show All | Cleaning | Laundry>`. Older items are sometimes named for a different month than their folder, so don't copy a name blindly.
- One item per banner. US and CA are **language versions of the same item** (en-US and en-CA), not separate items. es-US and fr-CA are not built yet.

| Item | Position | Meaning |
|---|---|---|
| Show All | `cat_1_l_clnla` | Cleaning and Laundry (Show All) |
| Cleaning | `cat_1_l_clnla-cl` | Cleaning subcategory |
| Laundry | `cat_1_l_clnla-la` | Laundry subcategory |

Position comes along when you duplicate a banner of the same type, so you normally don't change it.

## Start by copying last month's items

Copy a previous month's items rather than creating from the template. It brings the layout and defaults with it.

1. Open the old item, then **Home > Copy to**. Type the destination folder path into the dialog's **Path** box (it is editable) and click **Copy**. Moving through the tree is slow.
2. With the copy selected, **Home > Rename** and use the `FWB - <MMDD> - <type>` name.
3. The copy keeps the original's language versions (en-US, en-CA, es-US, fr-CA, sometimes two versions each). Clean them up as below.

### Versions

- The Delete button on the Home tab **deletes the whole item**, not a version. Cancel that dialog if it appears.
- To remove a version, use **My Toolbar > Remove**. It removes the version you have selected, and asks "remove version N?". Choose the version first from the version dropdown at the top right.
- The version dropdown only offers "Add version".
- In the copies we built, en-US had one version and en-CA had two (an old one and the copy). es-US and fr-CA each had two.
- What we did: remove es-US and fr-CA versions entirely (they carried 2026 copy), remove the older en-CA version, and **overwrite** the remaining en-US and en-CA versions in place. Overwriting is fine and simpler than add-then-delete.
- Adding a version (rather than overwriting) sets **Valid from** to the current date and time on the new version. The old items had it blank, so clear it (Lifetime > Valid from > Clear) and save.

## Switching language quickly

Add `&la=en-US` or `&la=en-CA` (or `es-US`, `fr-CA`) to the Content Editor URL:

```
https://dep2.melaleuca.com/sitecore/shell/Applications/Content%20Editor.aspx?sc_bw=1&la=en-CA&fo=<item path>
```

`fo=` takes an item path or ID and selects the item. This is much faster than clicking the flags, whose positions move depending on the label width.

## Fields that matter

| Section | Field | What to put |
|---|---|---|
| Data | **Promo Id** | `<start yyyymmdd>\|<end yyyymmdd>\|<destination>`, for example `20270101\|20270131\|30149`. No spaces around the pipes. The destination is the product SKU, or the page name for a landing page or category (for example `Featured This Month Landing`, `Supplements Category`). |
| Data | **Creative** | `<call to action text>\|Cat\|All`. "Cat" means category banner and "All" means all customers. The CTA text is the analytics label, so use plain text with no line breaks and no ❯ arrow (for example `Shop Rustic Touch Furniture Polish\|Cat\|All`). |
| Data | **Position** | Inherited from the copy. See the table above. |
| Description | **Body** | The banner HTML (see below). |
| Media | **Desktop Background Image** | Full-size image. |
| Media | **Tablet Background Image** | The `-medium` image. |
| Media | **Mobile Background Image** | The `-small` image. |
| Navigation | **Link** | Internal link to the destination page, set per language version. |

Fields left empty on these banners: Background Color, Title, the Video fields, Calendar, Dynamic CTA and Show LSD Amount.

### Body

Body is a rich text field that holds the markup from `banners/2027-01-category-banners/build.mjs` (the six generated HTML files between the `BANNER START` and `BANNER END` comments).

- Use **Edit HTML** under the field, click into the text area, select all, type or paste the markup, then **Accept**. It accepts the markup as typed, including `&nbsp;` and `❯`.
- The Ecosense logo is an `<img>` inside Body with a full CDN URL, so Body is not image-field based.
- US and CA Body are the same unless the positions differ.

### Images

Each image field holds a reference to a **media library item**, not a URL:

```
<image mediaid="{GUID}" alt="…" />
```

The media items are CDN media under:

```
/sitecore/media library/Foundation/AWS/mela-cdn-source-prod/na/images/product-store/category-landing/banners/2027/0102/
```

Names are `cat-cleaninglaundry-{30149|cleaning|laundry}{|-medium|-small}-{enus|enca}`.

**Browse CDN works but is slow.** The tree starts at `na/images`, and `product-store` has years of dated folders, so you scroll a long way to reach `category-landing/banners/2027/0102`. It is faster to enter the reference directly:

1. Turn on **My Toolbar > Raw values**. The image and link fields become plain text boxes.
2. Look up each media item's ID by opening its path with `fo=<media item path>`. The ID is in the Quick Info section. Read it as text from the Item ID box rather than from a screenshot, so you don't misread characters.
3. Type the `<image mediaid="{GUID}" alt="…" />` value into the field. Use a descriptive `alt`.
4. Save, then turn Raw values off and check that the previews show the right artwork (`…/banners/2027/0102/…` in the URL line under each field).

Mapping: desktop = full size, tablet = `-medium`, mobile = `-small`, and use the `enus` files on en-US versions and `enca` on en-CA.

### Link

Raw value looks like:

```
<link text="" anchor="" linktype="internal" class="" title="" target="" querystring="" id="{PAGE-ID}" linkattribute="" />
```

Set `id` to the destination page item. The Link is stored per language version, so en-US and en-CA each need the page from their own content tree:

- US: `/Melaleuca/ProductStore/North America/US/Home/productstore/...`
- CA: `/Melaleuca/ProductStore/North America/Canada/Home/ProductStore/...` (note `ProductStore` is capitalized in the CA tree)

## Finding the product detail page for a SKU

Page names do not reliably contain the SKU, and searching Sitecore for the SKU only returns product data items. Use the SKU item instead:

1. Open `/sitecore/content/Shared/Data/Product Data/Products/<first digit>/<second>/<third>/<SKU>` (for SKU `30149` that is `Products/3/0/1/30149`).
2. Switch to a language version (the item has no English version).
3. In the **Metadata** section, **Pdp Pages** lists the product detail page item that belongs to the SKU.
4. Open that page by name and read its Item ID and item path.

What we found:

| SKU | PDP page | US ID |
|---|---|---|
| 30149 (MelaPower 9x Laundry Detergent) | `…/productstore/Hidden Event/MelaPower 9x Laundry Detergent30149` (URL `/productstore/hidden-event/melapower-9x-laundry-detergent30149`) | `{9516CDB2-E4BE-47E9-B07A-04738ADB6D1F}` |
| 3427 (Rustic Touch Furniture Polish) | `…/productstore/Cleaning and Laundry/Rustic Touch Furniture Polish sprayer not included` | `{DC8EEA1C-3B68-447F-A7A1-5AB01F82426D}` (given by the content team) |

The CA equivalents use the same item names under `North America/Canada/Home/ProductStore/…`. CA IDs: MelaPower `{78BEBD42-DB9F-4D79-B46B-1728049A3AD1}`, Rustic Touch `{B876179E-6AE1-4F7F-A231-C3C4EE51AD06}`. We did not verify that the CA Rustic Touch page is SKU 3427, only that it has the same name.

Destinations come from the DART board. For January 2027 page 10: Cleaning & Laundry and Laundry go to SKU 30149, Cleaning goes to SKU 3427. The "3rd" banners on that page belong to other components.

## Content Editor quirks

- Item IDs, `Raw values`, and some dialogs only work reliably when the page has fully loaded. Wait a few seconds after navigating before clicking.
- Element references (and positions of some ribbon controls) can change after every page load, so locate fields again after navigating.
- The ribbon's **Save** is at the top left. Saving after each language version avoids losing edits when you navigate.
- New items inherit the workflow of the copy. The copies show "the selected version will not be visible on the Web site because it is not in the final workflow step", the same as the 2026 items. Workflow was not advanced.
- The Product field on PDP items can look empty for the English version. Use a US language version to see it.

## Not done yet

- Adding these items to the category landing pages. When we do, create **new versions** of the page items so live content is untouched, and check how publishing and workflow are set up before changing anything.
- Spanish (es-US) and French (fr-CA) versions.
- Publishing.
- Alt text should be reviewed. The values used were written without seeing the final artwork:
  - Cleaning: "Rustic Touch Furniture Polish with citrus fruit on a green backdrop".
  - Laundry and Show All: "Ecosense laundry products on a light blue backdrop".
