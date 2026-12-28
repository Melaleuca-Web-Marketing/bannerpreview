# Sitecore PDP renderings: full ID reference

Everything needed to hand-build or generate the **Final renderings** XML of a Product Detail Page (dep2). All IDs are complete. The working generator is `pdp-builds/sitecore-backups/gen-2pack-layout.mjs`; the verified output is `2pack-final-renderings-v2-flat.xml` in the same folder.

## Layout XML

Page item field: Final renderings. Device `{FE5D7FDF-89C0-4D99-9AA3-B5FBD009C9F3}`.

```
<r xmlns:p="p" xmlns:s="s" p:p="1"><d id="{FE5D7FDF-89C0-4D99-9AA3-B5FBD009C9F3}">
  <r uid="{NEW-GUID}" p:before="*" | p:after="r[@uid='{PREVIOUS-UID}']"
     s:ds="{datasource item}" s:id="{rendering id}" s:par="Name=value&amp;Name2=value2" s:ph="{placeholder}" />
</d></r>
```

- First rendering uses `p:before="*"`, each next one `p:after="r[@uid='{previous}']"`.
- `s:par`: parameter **names keep literal spaces** (`Remove Default Padding=1`). `%20` in a name is mangled to `_20` and silently ignored. Values are URL-encoded (`{GUID}` becomes `%7BGUID%7D`, `#` becomes `%23`). In the XML attribute the separator `&` is written `&amp;`.
- Omit `s:par` when a rendering takes no parameters.
- Placeholders (about-product is `{22D51BE0-5B38-4088-A8F8-DB2AE7D9AF11}`):
  - top level: `/main/about-product-{22D51BE0-5B38-4088-A8F8-DB2AE7D9AF11}-0`
  - CB1 children: `<top>/contentblock-left-{CB1 uid}-0`, `<top>/contentblock-right-{CB1 uid}-0`
  - Benefit List Container children: `<top>/benefit-item-{BLC uid}-0`
  - Width Control Container children (only if nested): `<top>/width-control-container-items-{WCC uid}-0`
- Flat (no Width Control Container) was tested and renders fine.
- Saving: the page needs the required **Product** field filled, otherwise Content Editor shows a "critical errors" dialog that must be confirmed (OK) or the save does nothing.
- Page `Themes` for Coco & Lala: `{0F2E9B21-B169-4E3F-8484-C4DEF07D5A87}` (Benefit List Enhancement with IMG Background).

## Rendering IDs

| Rendering | ID |
|---|---|
| Width Control Container | `{98028B02-C140-4AF9-9F47-1F056F3D026C}` |
| Content Block 1 (CB1) | `{67AC613B-B077-4A1A-A288-DD969A08CC19}` |
| Content Block Image | `{1B4D8946-167F-4391-BC0C-B1CE38DB7568}` |
| Content Block RTE | `{86158159-E286-47CB-B7E1-5522E12AD7CA}` |
| Benefit List Container (BLC) | `{C564BAE4-E4E4-421D-B1EB-2DABECDF2CFD}` |
| Benefit Item | `{99BABDC2-A056-4DAE-952B-0BF5A2836FF5}` |
| Full Width Banner | `{6B7A1EF1-C81D-4852-B40E-546C899490AB}` |
| RichText (likely) | `{31F6E534-2E81-47E9-8CA6-E546CBE8DDF6}` |

## Parameters per rendering

| Rendering | Parameters |
|---|---|
| CB1 | `LayoutGrid`, `MobileSwap`, `MobileContain`, `Remove Default Padding`, `Remove Vertical Padding`, `No Mobile Image`, `Color` (hex, background), `WrapperBackground`, `HorizontalAlignment`, `VerticalAlignment`, Margin/Padding*, `Hide For WeChat`, `Left Full Width`, `Right Full Width`, `Remove MaxWidth` |
| Content Block Image | `No Desktop Image`, `Use Hidden Instead of Opacity` |
| Content Block RTE | none used |
| Benefit List Container | `Columns`, `Orientation`, `Preferred`, `Hide Header`, `Border`, `Color`, `WrapperBackground`, desktop and mobile background image |
| Benefit Item | `ImageAlignment`, `BackgroundColor`, `Image Classes`, others |
| Width Control Container | `ContainOnDesktop`, `ContainOnMobile`, `Remove Padding` |

Checkbox parameters take `1`. Droplist parameters take the option item ID below.

### Content Block Image rules (tested in preview)

- **Picture mode** (photo beside text, e.g. the bundle block): **no parameters**.
- **Background mode** (hero, image fills the CB1 column): `No Desktop Image=1` and `Use Hidden Instead of Opacity=1`. Corrected 2026-12-28 after the 2-Pack hero showed its desktop photo twice on stage (the full-width background plus a smaller copy in the column) with `Use Hidden Instead of Opacity=1` alone. Ticking `No Desktop Image` as well gave the column picture `md:hidden`; the background stayed.
- `No Desktop Image` hides the picture at md and up (`md:opacity-0`, or `md:hidden` with Use Hidden). That is what a hero needs (the background shows the photo), and why a picture-mode image must not have it.
- Unresolved: the Four Types note further down says a picture-mode image takes `No Desktop Image=1` alone. That contradicts the rule above (it would hide the picture at md and up); check it on the page before reusing it.

### Colors

- `Color` on a CB1 renders as the inline background of `.m-contentBlock__backgrounds`. `Color` on a BLC renders as the article background.
- Blue `#BADEE7` (rgb 186, 222, 231). Beige `#E2DFD9` (rgb 226, 223, 217).

## Option item IDs

Under `/sitecore/system/Settings/Project/Common/Presentation/Benefits/` (Unicorn-controlled, read only).

| Parameter | Option | ID |
|---|---|---|
| LayoutGrid (CB1) | 50-50 | `{DED5250D-86F2-4A21-84BF-2FCBFB48F803}` |
| LayoutGrid (CB1) | 40-60 | `{5A67D324-E127-4217-81CB-FD9B71F48316}` |
| LayoutGrid (CB1) | 60-40 | `{DC577E4C-A9A9-4004-A13F-2B9BF5067341}` |
| LayoutGrid (CB1) | 30-70 | `{9747B4ED-90A4-4512-9319-FE12FEA913C9}` |
| LayoutGrid (CB1) | 70-30 | `{5D811E56-BCCF-4676-B150-C6B77B3C78DD}` |
| Columns | 2 | `{C1231C72-3E59-46BA-88E9-51F6381C05CD}` |
| Columns | 3 | `{E2582149-126A-4561-B302-047357DE55A3}` |
| Columns | 4 | `{63612555-71AA-44DB-B96F-1B5FFC01C875}` |
| Columns | 5 | `{712D293D-E390-4417-8A70-A0F193FFF643}` |
| Orientation | Horizontal | `{D3783D1A-1789-4469-9016-C863FF5063BB}` |
| Orientation | Vertical (stacks images full width, avoid) | `{138E0B80-DD40-4A52-BC20-737C610B9827}` |
| Preferred | Preferred | `{FC9DF305-E1EF-455A-8384-F3634AA6D385}` |
| ImageAlignment | Center | `{3D1A8116-49E4-46ED-B8EE-660ECBBA6B8F}` |

LayoutGrid options live under `/sitecore/system/Settings/Project/Common/Presentation/Layout Grid/`. ImageAlignment has only Center. Not collected yet: padding and margin options. Read them from the items in Content Editor (`fo={GUID}`) when needed.

## 2-Pack (en-US) datasources

Folder `/sitecore/content/Shared Datasources/NA/aboutthisproduct/Pets/Soft Chews 2 Pack` is `{EB3FEF38-45C1-4EBF-BBF1-C29D47067029}`. Shared folder is `.../Pets/Shared`. Page: `{CE06DF4C-51D6-49E2-BA9A-65B3CF14D9A0}`.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - Mix and Match | `{2E8EC131-2312-48A5-AD39-BD22C3F8EB13}` |
| Hero image | 01 - CB Image - mobile image | `{DFDA5D37-F052-4BE9-B2BA-25FF8C590208}` |
| Hero text | CB RTE (right) | `{F7906162-41DC-4421-BF75-F66858CF6BDE}` |
| Icon strip BLC | | `{19F56C8A-10DE-4DE2-98A8-3F21BFC3E4AF}` |
| Icon strip items | 1 to 4 | `{7993C28E-5B30-4221-A1E8-6260EC8316C5}`, `{8C569BC7-90F7-41DF-8608-2E37AAC0DDAC}`, `{81782386-E2F3-4646-9C5E-62CEE84FDD58}`, `{7C76D4DA-0A7C-473F-9CD8-5BA550AA6DEE}` |
| What's Included BLC | | `{B80976BB-4A86-468A-A370-4F4B4220D8E2}` |
| What's Included items | Gut, Hip | `{D92C66AF-D22A-4D37-AAA8-5B5BE8F0CD29}`, `{F784117F-628B-49CB-88FF-B7FD2BD34D90}` |
| Pet Care BLC (shared) | | `{1BF1E850-05B2-483B-890F-9B0DCF436057}` |
| Pet Care items (shared) | Gut, Hip, Skin | `{E8904DC0-52B4-4B31-9652-992855C1D6EF}`, `{C2B27EA0-CA01-4BC3-B680-3D86BF0E1AF8}`, `{58A243B8-DC7C-4D26-B7DE-F454EB90B19B}` |
| Bundle CB1 (shared) | | `{FFC4B61C-013D-498B-99BA-141943E3C1E1}` |
| Bundle RTE (shared) | | `{E991D2B3-C325-4414-93A5-89F5B8819997}` |
| Bundle image (shared) | | `{4ECF96EA-A79C-44BA-9DCE-557E45BA0FCA}` |

## Block recipes (parameters used on the 2-Pack)

| Block | Rendering | Parameters |
|---|---|---|
| Hero | CB1 | `LayoutGrid={50-50}`, `Remove Default Padding=1`, `Remove Vertical Padding=1`, `No Mobile Image=1` |
| Hero image (left) | CB Image | `No Desktop Image=1`, `Use Hidden Instead of Opacity=1` (set on the stage 2-Pack page 2026-12-28; before that it had Use Hidden only and showed the photo twice) |
| Hero text (right) | CB RTE | none |
| Icon strip | BLC | `Columns={4}`, `Orientation={Horizontal}`, `Hide Header=1`, `Color=#BADEE7` |
| Icon strip item | Benefit Item | `ImageAlignment={Center}` |
| What's Included | BLC | `Columns={2}`, `Orientation={Horizontal}`, `Preferred={Preferred}` |
| What's Included item | Benefit Item | none |
| Pet Care | BLC | `Columns={3}`, `Orientation={Horizontal}` |
| Pet Care item | Benefit Item | `ImageAlignment={Center}` |
| Bundle | CB1 | `LayoutGrid={50-50}`, `MobileSwap=1`, `Remove Default Padding=1`, `Remove Vertical Padding=1`, `No Mobile Image=1`, `Color=#BADEE7` |
| Bundle text (left) | CB RTE | none |
| Bundle image (right) | CB Image | none (picture mode) |

## Media

Library path: `/sitecore/media library/Foundation/AWS/mela-cdn-source-prod/na/images/aboutthisproduct/pets/Coco And Lala/<name without extension>`. Image field value: `<image mediaid="{ID}" alt="..." width="..." height="..." />`. Media only exists after the image sync runs; `header-63908` (2-Pack hero) is pending it.

| Media | ID |
|---|---|
| 60291h-01-enus | `{9012DCD4-E49A-5641-066F-1115A2F7BFB9}` |
| 60292h-01-enus | `{8F2DB76D-5421-92B1-AF51-BF3EAAE4AEF8}` |
| icon-01--en-us | `{60B763FD-207D-5F61-2A6B-2FFC7E143AAD}` |
| icon-02--en-us | `{5EE000F1-A27F-66CF-8F08-1B9E9C8E45A8}` |
| icon-03--en-us | `{A1F4B996-CE18-EDAB-D63C-1470CE9A7E1A}` |
| icon-04--en-us | `{602173C4-F93F-56FE-A157-28577FB5D4FE}` |
| glamour-60291 | `{7BA6A6A2-BAD5-26BD-9DE4-B535A1EC32D4}` |
| glamour-60292 | `{78323A81-B811-031A-A059-7C6381454BF5}` |
| glamour-60293 | `{AB1FF20A-AEAF-C8AB-69EB-0235D37EFFFE}` |
| upsell-pet-group | `{10F902FB-FA6F-5B15-F4FF-1A8857407A84}` |
| upsell-pet-group-mobile | `{743812D5-AF9A-FA4E-CB0A-6FFA89B81994}` |

## Gut Health datasources (en-US)

Folder `/sitecore/content/Shared Datasources/NA/aboutthisproduct/Pets/Gut Health Soft Chews` is `{44E06C30-84C0-4EF3-AFD5-D249752BDD75}`. Items were copied from the 2-Pack, renamed, and filled from `pdp-builds/coco-lala-gut-health/build.mjs`.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - A Happier Gut | `{75B40C15-C98C-43D3-8775-B4071576F969}` |
| Hero image | 01 - CB Image - hero (header-60291, mobile header-60291-mobile) | `{E078D349-3110-46B4-B405-2F0969423820}` |
| Hero text | 02 - CB RTE - A Happier Gut | `{9357B7AD-A586-423F-9829-B211C0127BEA}` |
| Four Types CB1 | 03 - CB1 - Four Types of Support | `{A2E48579-889E-425F-B37C-6FC43794255A}` |
| Four Types image | 03 - CB Image - Four Types (benefit-60291, mobile benefit-60291-mobile) | `{2D274320-5555-4DFC-AE7C-D893AE1B8796}` |
| Four Types text | 04 - CB RTE - Four Types | `{33871BDF-CB18-4A50-8108-7F4A9269D1DB}` |

The Icon Strip BLC `{19F56C8A-10DE-4DE2-98A8-3F21BFC3E4AF}` now lives in `.../Pets/Shared` (ID unchanged), so the 2-Pack, Gut Health and Hip & Joint pages all use it.

Four Types block: CB1 `LayoutGrid={50-50}`, `Remove Default Padding=1`, `Remove Vertical Padding=1`, `WrapperBackground` beige `#E2DFD9`; CB Image in picture mode, `No Desktop Image=1` only (no Use Hidden).

Content Editor tips: Copy to / Move to dialogs accept a typed path in the Path box; Rename (ribbon) edits the selected item, so select the item (not the folder) first. Image fields take `<image mediaid="{ID}" alt="..." />`.

More media: header-60291 `{12A4284F-1026-BC59-BD18-779DA5D65807}`, header-60291-mobile `{9DDE3DD6-639C-9756-6308-B458630185E8}`, benefit-60291 `{F97B5B8C-6DB1-C633-70BF-A0BD8896867D}`, benefit-60291-mobile `{CE4DD555-0800-DD1F-FA9C-01D136EFC75B}`, header-63908 `{5782DC2E-ED87-564D-39C2-8A76B32E9261}`, header-63908-mobile `{8192FA68-AFFA-1825-1ACF-4A0CF14987EB}`. The 2-Pack hero image item is now filled with the 63908 pair.

## Hip & Joint datasources (en-US)

Folder `.../Pets/Hip and Joint Soft Chews` is `{3D5D47F1-D362-4023-B78B-945FC1650443}`. Same six items as Gut Health, copied from it.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - Keep Them Moving | `{25B38BE7-AC6B-40BC-B2CE-D885C296805C}` |
| Hero image | 01 - CB Image - hero (header-60292 `{36DF0004-A86D-5AA5-081C-251524DCE309}`, mobile `{6F3D1269-1951-C19E-DC2F-73AED79301FB}`) | `{AECB2D0C-9BC5-4B68-88A1-560D03E75B87}` |
| Hero text | 02 - CB RTE - Keep Them Moving | `{42716E8B-B710-465C-8F90-301639C88DDE}` |
| Daily Joint CB1 | 03 - CB1 - Daily Joint Support | `{243780E1-FD23-4CEC-BEEF-674DF522E892}` |
| Daily Joint image | 03 - CB Image - Daily Joint Support (benefit-60292 `{68BD5B39-6D77-D70E-B501-17A1A1425102}`, mobile `{AF813FFA-922A-D9C1-16B9-0575D19770E1}`) | `{26924AB0-DF9C-44AB-88DD-2AF5B1C07B48}` |
| Daily Joint text | 04 - CB RTE - Daily Joint Support | `{9F0AF699-6A80-4D08-A19F-6AC6FD0BE65C}` |

Hip & Joint hero layout differs from Gut Health: image LEFT, text RIGHT, no `MobileSwap`, no `No Mobile Image` (as in `pdp-builds/coco-lala-hip-joint/build.mjs`); the hero image uses `No Desktop Image=1` and `Use Hidden Instead of Opacity=1` (not yet built in Sitecore; the 2-Pack showed Use Hidden alone is not enough).

## Advanced Skin Support datasources (en-US)

Folder `.../Pets/Advanced Skin Support` is `{FF07C213-C6B8-482D-9897-2E8582AD7293}`.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - Healthy Skin | `{D29384A3-1B35-4842-8458-46CA1D25CB8F}` |
| Hero image | 01 - CB Image - hero (header-60293 `{A1802F30-FCB5-EF84-650D-631250EE388B}`, mobile `{60812142-CF63-3CB7-4335-9173C8BAD24D}`) | `{C935C10E-7934-4688-8E83-154B14B041CA}` |
| Hero text | 02 - CB RTE - Healthy Skin | `{E4BBADDD-6F67-458E-BBF1-494BDDE1B736}` |
| Daily Skin CB1 | 03 - CB1 - Daily Skin Support | `{AF785382-8D30-4346-AE76-F03B669EE034}` |
| Daily Skin image | 03 - CB Image - Daily Skin Support (benefit-60293 `{AAAB81E2-6653-CD1E-81EF-62F0AEE84356}`, mobile `{37EA06B3-5952-5402-DB59-8B5E9A3D9073}`) | `{1852A6A5-7D16-4899-819B-B595CBB986FB}` |
| Daily Skin text (dosing list) | 04 - CB RTE - Daily Skin Support | `{91D1BE64-4F6C-455B-8569-8FCE1062D349}` |
| Icon strip BLC (3 icons) | 02 - BLC - Icon Strip (copy of the shared one, Veterinarian item deleted) | `{9E5F4DD9-F806-4BE6-A93F-6159764496AF}` |
| Icon strip items | No Artificial Colors or Dyes, No Artificial Flavors, Science-Backed Formula | `{824DC636-9DCB-4B7C-AA6E-F1E9B6FED1DF}`, `{B511C4AD-74AE-4AE1-99E3-CE7F172B464F}`, `{9123CFC4-DF61-4CDC-9F96-5C78081DC0E2}` |

Skin Support hero is text LEFT, image RIGHT with `MobileSwap=1` (like Gut Health). Its icon strip BLC uses `Columns={3}` instead of 4 (3 Column `{E2582149-126A-4561-B302-047357DE55A3}`).

## 3-in-1 Pet Travel Set datasources (en-US)

Folder `.../Pets/3 in 1 Pet Travel Set` is `{BBE46BB9-F5DB-461F-B121-07B2D845E363}`. No icon strip on this page.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - Ready for Wherever | `{49067F24-B16C-49B3-AFA6-FD9F771C14F3}` |
| Hero image | 01 - CB Image - hero (header-11559 `{B89AC803-FE8B-699D-50CB-4A54D8D31D61}`, mobile `{8844F720-D5C5-D870-ADA7-2400C3BFE8E0}`) | `{347B73C1-F50C-4438-B058-9A31612878D6}` |
| Hero text | 02 - CB RTE - Ready for Wherever | `{C76E7993-1F80-4F22-9769-41C881B1ADCF}` |
| Essential CB1 | 03 - CB1 - Travel Essential | `{E5253ADB-AA6A-44A3-88E6-81363EFE1077}` |
| Essential image | 03 - CB Image - Travel Essential (benefit-11559 `{DCFA440F-1022-E614-1452-F0CAA2B04933}`, mobile `{DF9A4A92-6758-3EAF-8FE9-C397FFC3A709}`) | `{F9353477-FD17-421A-B261-073E26A30607}` |
| Essential text (numbered list) | 04 - CB RTE - Travel Essential | `{32D08016-6A89-426B-AC87-5D3E34B23B24}` |

Layout: hero text LEFT, image RIGHT, `MobileSwap=1`. Essential block is blue: CB1 `Color=#BADEE7` (the builder used WrapperBackground; the 2-Pack confirmed `Color` is the Sitecore param), picture-mode image with `No Desktop Image=1`.

## Pet Bandana datasources (en-US)

Folder `.../Pets/Pet Bandana` is `{1092BBFA-843A-4EA7-913B-B9ED63272551}`. No icon strip.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - A Little Style | `{39D5C25D-6B34-4422-AB6E-11AB1C78FB01}` |
| Hero image | 01 - CB Image - hero (header-11560 `{122838BF-D63F-33B9-55A7-BB52EA86FA81}`, mobile `{AFCB0287-3867-989E-785F-B21A2D24687E}`) | `{88FB35A9-8F78-4B11-8302-CD27400EEFC4}` |
| Hero text | 02 - CB RTE - A Little Style | `{E2BE2720-83B4-4E48-802A-65C1C1DA96EB}` |
| Style list BLC | 03 - BLC - Add a little Style (copy of the Pet Care list, third item deleted, Formatted Title replaced) | `{847AF6ED-47A7-4398-9E01-DC6837585CFB}` |
| Style list items | 01 - BI - Sizes (benefit-11560-01 `{34510DE6-F540-EC1D-1E12-5BB3DC6F506B}`), 02 - BI - Pattern (benefit-11560-02 `{4675DC9B-4E53-69F8-07A3-820AF6BE4142}`) | `{B52A1BD1-A78B-4973-87C6-3795E271917E}`, `{F8C2056C-D9E1-4939-80A9-18C3ADEAFB4C}` |

Layout: hero text LEFT, image RIGHT, `MobileSwap=1`. Style list BLC: `Columns={2}` (`{C1231C72-3E59-46BA-88E9-51F6381C05CD}`), `Color=#E2DFD9` (beige), no Orientation (builder used the default). Benefit Item fields: `CTA` (cleared on the copies), `Description`, `Image`.

## Complete Pet Wellness Bundle datasources (en-US)

Folder `.../Pets/Complete Pet Wellness Bundle` is `{1DB50F87-4E86-495F-BA6D-2FE287A277E2}`. Only a hero and the What's Included list (no icon strip, Pet Care or bundle block). Needs the page theme `{0F2E9B21-B169-4E3F-8484-C4DEF07D5A87}`.

| Block | Item | ID |
|---|---|---|
| Hero CB1 | 01 - CB1 - All-New Pet Favorites | `{3ACA7D1B-4E24-4325-9713-D6A2DCABB0E8}` |
| Hero image | 01 - CB Image - hero (header-64300 `{98843742-DB4A-5424-2E2A-B72DA44AD4BC}`, mobile `{EB93B64E-AA52-47F2-DED8-AAC8E12868B1}`) | `{54864026-86B3-4665-BC63-F9000CCCEFD5}` |
| Hero text | 02 - CB RTE - All-New Pet Favorites | `{D08FB5E5-9935-4019-9C95-E8FE9B2E8619}` |
| What's Included BLC | 03 - BLC - Whats Included (copy of the 2-Pack list) | `{49E14F16-6A4C-4341-9840-504A5C21690A}` |
| Items in order | Gut Health, Hip and Joint, Skin Support, Travel Set, Pet Bandana | `{F246DB51-31BA-4391-9AD8-C56951A9EBAB}`, `{691AFF17-8716-4ADB-93AB-DDB6DB1474A1}`, `{95B4E306-C297-4A7A-AF81-83A16BF83DFF}`, `{6B913370-669D-4DF6-BFFE-822D490EF77A}`, `{5E0DA23D-B3CD-431B-9FCE-30385A6D5FAF}` |

Media: 60293h-01-enus `{895C55CD-F5A4-EE89-37AE-FD98A2C41CDC}`, 11559h-01-enus `{DD42BFEB-1288-A3EC-D441-8876470815FF}`, bandana-group-h-01-enus `{B56450AB-3E3A-A480-568D-12289EC26A58}`. The three new list items are copies of the Gut Health item with CTA cleared. Item order in the list follows the tree (sort order by creation); check it on the page.

Layout: hero text LEFT, image RIGHT, `MobileSwap=1`; list BLC `Columns={2}`, `Orientation={Horizontal}`, `Preferred={Preferred}`.

## Gotchas found while checking the datasources

- Image field values are XML: write `&amp;` in `alt`, never a bare `&` (`alt="Coco &amp; Lala ..."`). A bare `&` can make Sitecore read the field as empty. Text fields (Description, Formatted Title) are HTML, where `&amp;` is also correct.
- The Content Editor must be in View > Raw values to read or write field text through the page. The setting is per user and was found switched off once; turn it on again before scripted edits.
- A copied list (BLC) brings the source's Formatted Title with it. Check it against the build: the 2-Pack What's Included title still uses older markup (`text-gray-150 mb-0`, straight apostrophe, not centered), the Wellness Bundle copy was corrected to the build's.
- To compare a saved field with a build without printing it (HTML in output is blocked), hash both sides (djb2 over UTF-16 code units) and compare the numbers.

## CB1 datasource structure (learned the hard way)

**A CB1 owns its CB Image and CB RTE as sub-items.** In the 2-Pack (and the Shared bundle block) the tree is:

```
01 - CB1 - <name>
    01 - CB Image - <name>     (the photo; placed in the contentblock-left/right placeholder)
    02 - CB RTE - <name>       (the text)
```

The layout does not care where a datasource item sits, only its ID, so nesting is purely for organization. Keep it: every product folder now has `01 - CB1` with its image and RTE under it, and `03 - CB1` (the second block) with its own image and RTE. Lists (BLC) and their items follow the same rule (items under the BLC), and BLCs sit next to the CB1s.

**Copying a CB1 copies its sub-items too.** Copy to / Duplicate on a CB1 brings the whole subtree. Copying the 2-Pack CB1 into another folder therefore also created stale `01 - CB Image - mobile image` and `02 - CB RTE Right` children holding the 2-Pack's text and images. Delete those (or, better, copy the CB1 and then edit the copied children instead of copying the image and RTE separately). The stale copies were deleted from all six product folders; `Move to` the real image and RTE under their CB1 keeps their IDs, so nothing in the notes or layouts changed.

**A CB1 has its own image fields, separate from the CB Image item:**

| CB1 field | Type | Notes |
|---|---|---|
| Desktop Background Image | CDN image (Browse / Browse CDN / Properties / Clear) | Background behind the block from md up. The URL box is read-only: typing or setting it by script is reverted. Use **Browse CDN**, expand `pets` / `Coco And Lala`, pick the file, optionally fill Alt text, OK, Save. Stored as the CDN URL with the literal path (`.../pets/Coco And Lala/header-60291--en-us.jpg`). |
| Mobile Background Image | CDN image | Not set by us. The hero CB1s also carry the `No Mobile Image` parameter where the CB Image supplies the mobile picture. |

Copied CB1s carry the source's Desktop Background Image. The copies still held the lotion page placeholder (`header-lotion-01--en-us.jpg`). Rule used now:

- **Hero CB1s** (photo fills the block): set Desktop Background Image to the product's `header-<SKU>--en-us` file (Gut Health 60291, Hip & Joint 60292, Skin Support 60293, Travel Set 11559, Bandana 11560, Wellness Bundle 64300, 2-Pack 63908).
- **Picture-mode CB1s** (photo beside text: the Four Types / Essential blocks and the Shared bundle): leave Desktop Background Image empty (the lotion placeholder was cleared). The photo comes from the CB Image item.

How to script the picker (the dialog is a same-origin iframe, reachable from the page): click the `Browse CDN` link, then in `#jqueryModalDialogsFrame` > `iframe` expand the `pets` and `Coco And Lala` tree nodes (click the node's glyph image), click the item link by exact name, then click OK. Pasting text into the URL box does not work.

**Other scripting notes:** after Delete the page's URL no longer matches, which makes the browser tool report a stalled navigation; set `window.location.href` from script instead and wait. The Content Editor's Raw values toggle is per user and was switched off again later; when off, the field labels are not `.scEditorFieldLabel`, so find fields by their input values instead.

## Smartling translation (Spanish, US) for the datasources

Process (Content Editor): select the item, **SMARTLING** ribbon tab, **Translate**. Three dialog steps:

1. **Translation options.** "Translate subitems" is on by default; Related Items stays "Do not translate". Turn subitems **off** for a CB RTE (so only that RTE is sent), leave it **on** for a list (BLC) so the formatted title and its benefit items go together. A CB1 with subitems would also send its CB Image (alt text only), which we don't need: the team writes the Spanish alt text itself.
2. **Summary Report.** Lists the items that will be sent (source English (United States), profile `SharedData-enUS`). Check the count: 1 for an RTE, BLC plus its items for a list.
3. **Add to Smartling Job** (Create New Job tab, never "Add to Existing Job", which lists other people's jobs). Fields: Job name, Description, Due Date + time, Authorize Job (checked), Target Locales (tick Spanish (United States)). Submit gives "Items were queued for translation. They will appear in Smartling soon."

Conventions we follow:

- **Job name:** `<today yyyymmdd>-<itemID>-<Product><BlockDescriptor>-<initials>`, one job per item, each name distinct, e.g. `20261218-{C76E7993-1F80-4F22-9769-41C881B1ADCF}-PetTravelSetCB1Travel-JT`.
- **Description:** only the XD page number and the deep link to that product's desktop screen, e.g. `Page 10: https://xd.adobe.com/view/c877ea4d-9557-4dbb-8389-b2b5d0c51bb5-9d24/screen/4b67ccb1-a8e5-41e6-a9df-69d050c374f3/`.
- **Due date:** 3 business days from the submission date; time defaults are fine (we used 6:00 PM).
- Items shared across products (icon strip, Pet Care list, bundle RTE) are submitted once, with the first product's jobs.

XD desktop screens (viewer shows "N of 18"): Gut Health page 2 `714c1cc4-cb36-4865-a37c-fccaa2f76ed0`, Hip & Joint 4 `e6c1e27d-3efe-4a98-9488-44479bdafb0b`, 2-Pack 6 `0e149e08-577a-4f71-806a-8c543ba7320f`, Skin Support 8 `66207280-1263-4bac-88c5-847ed25d46e0`, Travel Set 10 `4b67ccb1-a8e5-41e6-a9df-69d050c374f3`, Bandana 12 `80da34be-f160-4e97-9b93-5d08f5ec1df6`, Wellness Bundle 14 `8883a8ec-cb3a-4d74-bb1e-d789a4723b7b` (all under `https://xd.adobe.com/view/c877ea4d-9557-4dbb-8389-b2b5d0c51bb5-9d24/screen/<id>/`).

Jobs submitted 2026-12-18 (due 12/23/2026): Travel Set hero RTE `{C76E7993-1F80-4F22-9769-41C881B1ADCF}` and Essential RTE `{32D08016-6A89-426B-AC87-5D3E34B23B24}`; Gut Health RTEs `{9357B7AD-A586-423F-9829-B211C0127BEA}`, `{33871BDF-CB18-4A50-8108-7F4A9269D1DB}`; Hip & Joint RTEs `{42716E8B-B710-465C-8F90-301639C88DDE}`, `{9F0AF699-6A80-4D08-A19F-6AC6FD0BE65C}`; Skin Support RTEs `{E4BBADDD-6F67-458E-BBF1-494BDDE1B736}`, `{91D1BE64-4F6C-455B-8569-8FCE1062D349}` and strip list `{9E5F4DD9-F806-4BE6-A93F-6159764496AF}`; Bandana RTE `{E2BE2720-83B4-4E48-802A-65C1C1DA96EB}` and list `{847AF6ED-47A7-4398-9E01-DC6837585CFB}`; Wellness RTE `{D08FB5E5-9935-4019-9C95-E8FE9B2E8619}` and list `{49E14F16-6A4C-4341-9840-504A5C21690A}`; 2-Pack RTE `{F7906162-41DC-4421-BF75-F66858CF6BDE}` and list `{B80976BB-4A86-468A-A370-4F4B4220D8E2}` (its title was corrected to the design first); shared strip `{19F56C8A-10DE-4DE2-98A8-3F21BFC3E4AF}`, Pet Care `{1BF1E850-05B2-483B-890F-9B0DCF436057}`, bundle RTE `{E991D2B3-C325-4414-93A5-89F5B8819997}`.

Scripting notes for this dialog: it lives in `#jqueryModalDialogsFrame` (same-origin, nested iframe). Check it opened before typing (typing with no dialog sends keystrokes to the page), type into the fields with real keyboard input after clicking them, and verify the form values from the dialog's inputs and textarea before pressing Submit. Don't click the SMARTLING ribbon tab until the page has finished loading.
