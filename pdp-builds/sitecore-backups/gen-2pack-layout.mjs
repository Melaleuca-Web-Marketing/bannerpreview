// Builds the Final Renderings delta for the Coco Lala Soft Chews 2Pack page (en-US, version 2).
//   node gen-2pack-layout.mjs [flat|nested]   ->  2pack-final-renderings-v2-<mode>.xml
// "flat": every block is a direct child of the about-product placeholder (how the Elevate page is built).
// "nested": every block sits inside one Width Control Container (how the PDP builder models it).
import { writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

const mode = process.argv[2] || "flat";
const ABOUT = "{22D51BE0-5B38-4088-A8F8-DB2AE7D9AF11}";
const DEVICE = "{FE5D7FDF-89C0-4D99-9AA3-B5FBD009C9F3}";
const R = { wcc: "{98028B02-C140-4AF9-9F47-1F056F3D026C}", cb1: "{67AC613B-B077-4A1A-A288-DD969A08CC19}", cbi: "{1B4D8946-167F-4391-BC0C-B1CE38DB7568}", cbrte: "{86158159-E286-47CB-B7E1-5522E12AD7CA}", blc: "{C564BAE4-E4E4-421D-B1EB-2DABECDF2CFD}", bi: "{99BABDC2-A056-4DAE-952B-0BF5A2836FF5}" };
const V = { grid5050: "{DED5250D-86F2-4A21-84BF-2FCBFB48F803}", col2: "{C1231C72-3E59-46BA-88E9-51F6381C05CD}", col3: "{E2582149-126A-4561-B302-047357DE55A3}", col4: "{63612555-71AA-44DB-B96F-1B5FFC01C875}", horiz: "{D3783D1A-1789-4469-9016-C863FF5063BB}", preferred: "{FC9DF305-E1EF-455A-8384-F3634AA6D385}", center: "{3D1A8116-49E4-46ED-B8EE-660ECBBA6B8F}" };
const BLUE = "#BADEE7";
const guid = () => "{" + randomUUID().toUpperCase() + "}";
// Parameter names go in with literal spaces (Sitecore mangles %20 into _20 and then ignores the parameter); only values are URL-encoded.
const enc = (o) => Object.entries(o).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

const rows = [];
let prev = null;
function add({ id, ds, ph, par, uid = guid() }) {
  rows.push({ uid, id, ds, ph, par, after: prev });
  prev = uid;
  return uid;
}

const BASE = `/main/about-product-${ABOUT}-0`;
let root = BASE;
if (mode === "nested") {
  const wcc = add({ id: R.wcc, ph: BASE, par: { ContainOnDesktop: "1", "Remove Padding": "1" } });
  root = `${BASE}/width-control-container-items-${wcc}-0`;
}
const child = (parentUid, key) => `${root}/${key}-${parentUid}-0`;

// 1. Hero: CB1 with the photo on the left (background image) and the text on the right.
const hero = add({ id: R.cb1, ds: "{2E8EC131-2312-48A5-AD39-BD22C3F8EB13}", ph: root, par: { LayoutGrid: V.grid5050, "Remove Default Padding": "1", "Remove Vertical Padding": "1", "No Mobile Image": "1" } });
add({ id: R.cbi, ds: "{DFDA5D37-F052-4BE9-B2BA-25FF8C590208}", ph: child(hero, "contentblock-left"), par: { "No Desktop Image": "1", "Use Hidden Instead of Opacity": "1" } }); // checked on stage: Use Hidden alone leaves the picture showing over the background at md+; No Desktop Image is what hides it (Use Hidden makes that md:hidden)
add({ id: R.cbrte, ds: "{F7906162-41DC-4421-BF75-F66858CF6BDE}", ph: child(hero, "contentblock-right") });

// 2. Icon strip: four across, centered images, light blue.
const strip = add({ id: R.blc, ds: "{19F56C8A-10DE-4DE2-98A8-3F21BFC3E4AF}", ph: root, par: { Columns: V.col4, Orientation: V.horiz, "Hide Header": "1", Color: BLUE } });
for (const ds of ["{7993C28E-5B30-4221-A1E8-6260EC8316C5}", "{8C569BC7-90F7-41DF-8608-2E37AAC0DDAC}", "{81782386-E2F3-4646-9C5E-62CEE84FDD58}", "{7C76D4DA-0A7C-473F-9CD8-5BA550AA6DEE}"])
  add({ id: R.bi, ds, ph: child(strip, "benefit-item"), par: { ImageAlignment: V.center } });

// 3. What's Included: two across, Preferred (brand theme styles the images).
const incl = add({ id: R.blc, ds: "{B80976BB-4A86-468A-A370-4F4B4220D8E2}", ph: root, par: { Columns: V.col2, Orientation: V.horiz, Preferred: V.preferred } });
for (const ds of ["{D92C66AF-D22A-4D37-AAA8-5B5BE8F0CD29}", "{F784117F-628B-49CB-88FF-B7FD2BD34D90}"]) add({ id: R.bi, ds, ph: child(incl, "benefit-item") });

// 4. Pet Care (shared): three across, centered images.
const care = add({ id: R.blc, ds: "{1BF1E850-05B2-483B-890F-9B0DCF436057}", ph: root, par: { Columns: V.col3, Orientation: V.horiz } });
for (const ds of ["{E8904DC0-52B4-4B31-9652-992855C1D6EF}", "{C2B27EA0-CA01-4BC3-B680-3D86BF0E1AF8}", "{58A243B8-DC7C-4D26-B7DE-F454EB90B19B}"])
  add({ id: R.bi, ds, ph: child(care, "benefit-item"), par: { ImageAlignment: V.center } });

// 5. Bundle (shared): text on the left, photo on the right (picture at every width), light blue.
const bundle = add({ id: R.cb1, ds: "{FFC4B61C-013D-498B-99BA-141943E3C1E1}", ph: root, par: { LayoutGrid: V.grid5050, MobileSwap: "1", "Remove Default Padding": "1", "Remove Vertical Padding": "1", "No Mobile Image": "1", Color: BLUE } });
add({ id: R.cbrte, ds: "{E991D2B3-C325-4414-93A5-89F5B8819997}", ph: child(bundle, "contentblock-left") });
add({ id: R.cbi, ds: "{4ECF96EA-A79C-44BA-9DCE-557E45BA0FCA}", ph: child(bundle, "contentblock-right"), par: null }); // picture mode: no parameters (ticking No Desktop Image / Use Hidden hides the picture at md and up)

const xml = `<r xmlns:p="p" xmlns:s="s" p:p="1"><d id="${DEVICE}">` + rows.map((r, i) => {
  const pos = i === 0 ? `p:before="*"` : `p:after="r[@uid='${r.after}']"`;
  return `<r uid="${r.uid}" ${pos}${r.ds ? ` s:ds="${r.ds}"` : ""} s:id="${r.id}"${r.par ? ` s:par="${esc(enc(r.par))}"` : ""} s:ph="${r.ph}" />`;
}).join("") + `</d></r>`;
writeFileSync(`2pack-final-renderings-v2-${mode}.xml`, xml);
console.log(mode, rows.length, "renderings,", xml.length, "chars");
