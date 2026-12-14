// The class list (autocomplete, hover info, the right-click size menu, Ctrl+Alt+Up/Down) comes from the site's app.css.
// The extension is allowed to read that file. A normal web page is not (the site doesn't permit other sites to read it),
// so on localhost / the hosted site the stylesheet text is supplied instead, once, and remembered in this browser:
//   - the "Send to Builder" bookmarklet sends it from the live site along with the banners, or
//   - the person chooses a saved copy of app.css in the dialog below.

import { getBlob, putBlob, getJSON, setJSON } from "./store.js";
import { loadClassIndex, classIndexFromText } from "./classes.js";

const BLOB_KEY = "site-app-css";
const META_KEY = "cbt.classCss";

export async function saveClassCss(text, source) {
  await putBlob(BLOB_KEY, new Blob([text], { type: "text/css" }));
  await setJSON(META_KEY, { at: new Date().toISOString(), kb: Math.round(text.length / 1024), source });
}
export async function loadClassCss() {
  const blob = await getBlob(BLOB_KEY);
  return blob ? blob.text() : null;
}
export const classCssMeta = () => getJSON(META_KEY, null);

const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.filter((k) => k != null && k !== false));
  return e;
};
const day = (iso) => { try { return new Date(iso).toLocaleDateString(); } catch { return ""; } };

/** Explains how to supply the stylesheet and offers a file picker. onText(text) is called with a chosen file's text. */
export function showClassCssDialog({ onText, bookmarkletHint = true }) {
  const dlg = el("dialog", { className: "cssDlg" });
  const file = el("input", { type: "file", accept: ".css,text/css" });
  const msg = el("p", { className: "hint" });
  file.addEventListener("change", async () => {
    const f = file.files && file.files[0];
    if (!f) return;
    msg.textContent = "Reading…";
    try {
      await onText(await f.text(), "file");
      dlg.close();
    } catch (err) { msg.textContent = err.message; }
  });
  const close = el("button", { type: "button", textContent: "Close" });
  close.addEventListener("click", () => dlg.close());
  dlg.append(
    el("h3", { textContent: "Load the site's class list" }),
    el("p", {}, "Class suggestions, hover details and the right-click size menu (for example ", el("code", { textContent: "pl-20" }), " → ", el("code", { textContent: "pl-24" }),
      ") need the site's stylesheet. Browsers don't let this page read it directly, so give it a copy once. It is remembered in this browser."),
    el("ol", {},
      bookmarkletHint ? el("li", {}, "Easiest: on any melaleuca.com page, click the ", el("b", { textContent: "Send to Builder" }), " bookmark (set it up under Import from tab… in the Category banner tool). It sends the stylesheet too.") : null,
      el("li", {}, "Or open ", el("code", { textContent: "https://www.melaleuca.com/assets/productstore/css/app.css" }), " in a tab, save it (Ctrl+S), then choose the file: ", file)),
    msg, close);
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

/**
 * Sets up the class list for a builder page and keeps the status line current.
 * apply(index) hands the finished index to the page. Returns { applyText } for callers that receive the stylesheet text
 * (the bookmarklet message); it returns the number of classes found.
 */
export async function setupClassIndex({ statusEl, urls, apply, bookmarkletHint = true }) {
  const count = (idx) => [...idx.keys()].filter((k) => !k.includes(":")).length.toLocaleString();
  const render = (text, buttonLabel) => {
    statusEl.textContent = text;
    if (!buttonLabel) return;
    const b = el("button", { type: "button", className: "small", textContent: buttonLabel });
    b.addEventListener("click", () => showClassCssDialog({ onText: applyText, bookmarkletHint }));
    statusEl.append(" ", b);
  };
  const use = (idx, label, buttonLabel) => { apply(idx); render(`${count(idx)} classes ${label}`, buttonLabel); };

  async function applyText(text, source = "live site") {
    const idx = classIndexFromText(text);
    if (!idx.size) throw new Error("That file doesn't contain any CSS classes. Is it app.css?");
    await saveClassCss(text, source);
    use(idx, `from app.css (saved copy, ${day(new Date().toISOString())})`, "Update…");
    return [...idx.keys()].filter((k) => !k.includes(":")).length; // same count the status line shows
  }

  statusEl.textContent = "Reading app.css…";
  const direct = await loadClassIndex(urls).catch(() => null); // works inside the extension
  if (direct && direct.size) { use(direct, "from app.css"); return { applyText }; }

  try {
    const text = await loadClassCss();
    const meta = await classCssMeta();
    if (text) { use(classIndexFromText(text), `from app.css (saved copy${meta ? ", " + day(meta.at) : ""})`, "Update…"); return { applyText }; }
  } catch { /* nothing usable saved */ }

  render("Class suggestions are off.", "Load class list…");
  return { applyText };
}
