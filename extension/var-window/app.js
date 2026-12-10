// Variable Window Builder: lays out a row of variable windows and renders it with the live app.css at every
// breakpoint, then checks the copy against each window. The builder generates the window shell (size, images,
// link); the content block inside it (copy, alignment, text classes) is HTML you edit, per language.
import { kvGet, kvSet, DEFAULT_SETTINGS, loadSettings, saveSettings } from "./store.js";
import { SIZES, POS_X, POS_Y, SIZE_PX, DEFAULT_CONTENT, buildDoc, exportHtml, exportCss, pick, textOf, esc } from "./render.js";
import { createEditor, setClassIndex } from "../banner-preview/editor.js";
import { loadClassIndex } from "../banner-preview/classes.js";
import { formatHtml } from "../banner-preview/format.js";
import { analyzeRow as analyze } from "./analyze.js";
import { installAgentApi } from "./agent-api.js";

const $ = (id) => document.getElementById(id);
// Agents (Claude in Chrome etc.) wait on window.contentBuilders.ready, then use the API from agent-api.js.
let resolveReady;
window.contentBuilders = { ready: new Promise((r) => { resolveReady = r; }) };
const uid = () => Math.random().toString(36).slice(2, 9);
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

// ---- model -------------------------------------------------------------------------------
const newWindow = (size = "-md", lang = "EN-US") => ({
  id: uid(), size, rounded: false, href: "", css: "",
  deskX: "-left", deskY: "-middle", mobX: "-left", mobY: "-middle",
  content: { [lang]: DEFAULT_CONTENT },
  img: { [lang]: {} },
});

const sampleContent = ({ title, line2 = "", desc, color = "", align = "-left -top" }) =>
  `<div class="m-varWindow__content ${align}" aria-hidden="true">\n  <div class="pt-3 md:pt-5 leading-initial${color ? " " + color : ""}">` +
  `<h2 class="text-xl font-bold">${esc(title)}${line2 ? `<span class="block mb-0">${esc(line2)}</span>` : ""}</h2>` +
  `<p class="text-sm mt-6">${esc(desc)}</p></div>\n</div>`;

function newProject(name = "New row") {
  const ws = [newWindow(), newWindow(), newWindow()];
  ws[0].content["EN-US"] = sampleContent({ title: "The Gift That Keeps", line2: "Brewing", desc: "Count Down to Christmas ❯" });
  ws[1].content["EN-US"] = sampleContent({ title: "Diffuse Holiday", line2: "Cheer", desc: "Shop Now ❯" });
  ws[2].content["EN-US"] = sampleContent({ title: "Stay Fresh with New Exceed Mints", desc: "Shop Now ❯", color: "text-white" });
  return { id: uid(), name, langs: ["EN-US"], windows: ws, updated: Date.now() };
}

// Rows saved before the content block became editable HTML kept copy in separate fields.
function migrate(p) {
  for (const w of p.windows) {
    w.css ||= "";
    if (w.content) continue;
    w.content = {};
    for (const lang of p.langs) {
      const custom = w.html && w.html[lang];
      if (custom) {
        const tpl = document.createElement("template");
        tpl.innerHTML = custom;
        const c = tpl.content.querySelector(".m-varWindow__content");
        if (c) { w.content[lang] = c.outerHTML; continue; }
      }
      const t = (w.t && (w.t[lang] || w.t[p.langs[0]])) || {};
      w.content[lang] = sampleContent({
        title: t.line1 || "Window title", line2: t.line2 || "", desc: t.desc || "", color: w.color || "",
        align: `${w.alignX || "-left"} ${w.alignY || "-top"}`,
      });
    }
    w.href = w.href || ((w.t && w.t[p.langs[0]]) || {}).href || "";
    for (const k of ["t", "html", "alignX", "alignY", "color", "titleSize"]) delete w[k];
  }
  return p;
}

const PRESETS = [
  ["3m", "3 × medium (370)", ["-md", "-md", "-md"]],
  ["2l", "2 × large (570)", ["-lg", "-lg"]],
  ["lm", "Large + medium", ["-lg", "-md"]],
  ["ml", "Medium + large", ["-md", "-lg"]],
  ["3s", "3 × small (270)", ["", "", ""]],
  ["sml", "Small + medium + large", ["", "-md", "-lg"]],
];

let projects = [];
let P = null;               // current project
let S = loadSettings();
let activeWin = 0;
let activeLang = "EN-US";

const W = () => P.windows[Math.min(activeWin, P.windows.length - 1)];
const imgOf = (w, lang = activeLang) => (w.img[lang] ||= {});

// ---- persistence ----------------------------------------------------------------------------
let saveTimer = 0;
function save() {
  P.updated = Date.now();
  $("saveStatus").textContent = "Saving…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await kvSet("projects", projects);
      await kvSet("current", P.id);
      $("saveStatus").textContent = "Saved in this browser";
    } catch (e) {
      $("saveStatus").textContent = "Couldn't save: " + (e && e.message || e);
    }
  }, 300);
}

// ---- header: projects -----------------------------------------------------------------------
function renderProjects() {
  const sel = $("projSel");
  sel.textContent = "";
  for (const p of projects) sel.append(el("option", { value: p.id, textContent: p.name, selected: p.id === P.id }));
}
function switchTo(p) {
  P = p;
  activeWin = 0;
  activeLang = P.langs[0];
  renderAll();
  save();
}
$("projSel").addEventListener("change", (e) => switchTo(projects.find((p) => p.id === e.target.value)));
$("projNew").addEventListener("click", () => {
  const name = prompt("Name for the new row?", "New row");
  if (!name) return;
  const p = newProject(name);
  projects.push(p);
  switchTo(p);
});
$("projDup").addEventListener("click", () => {
  const p = JSON.parse(JSON.stringify(P));
  p.id = uid();
  p.name = P.name + " (copy)";
  for (const w of p.windows) w.id = uid();
  projects.push(p);
  switchTo(p);
});
$("projRename").addEventListener("click", () => {
  const name = prompt("Rename this row", P.name);
  if (name) { P.name = name; renderProjects(); save(); }
});
$("projDel").addEventListener("click", () => {
  if (!confirm(`Delete "${P.name}"? This can't be undone.`)) return;
  projects = projects.filter((p) => p !== P);
  if (!projects.length) projects.push(newProject());
  switchTo(projects[0]);
});

// ---- export / import ------------------------------------------------------------------------
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ tool: "var-window", version: 2, project: P }, null, 1)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: P.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + ".varwindow.json" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("importFile").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.tool !== "var-window" || !d.project || !Array.isArray(d.project.windows)) throw new Error("This isn't a Variable Window Builder export.");
    const p = migrate(d.project);
    p.id = uid();
    p.name = (p.name || "Imported") + " (imported)";
    projects.push(p);
    switchTo(p);
  } catch (err) { alert("Couldn't import: " + err.message); }
});

// Both functions below run inside the melaleuca.com tab, so they must be self-contained. A "row" is the set of
// variable windows that share a parent (a page can have several: e.g. the home page has a second one further
// down for new customers).

// Describes every row on the page so the user can choose which to import.
function listRows() {
  const abs = (u) => { try { return u ? new URL(u.trim(), location.href).href : ""; } catch { return ""; } };
  const bgOf = (e) => {
    if (!e) return "";
    const m = /url\(\s*["']?([^"')]+)/.exec(e.getAttribute("style") || "") || /url\(\s*["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage || "");
    return m ? abs(m[1]) : "";
  };
  const all = [...document.querySelectorAll(".m-varWindow")].filter((a) => !a.closest(".slick-cloned"));
  const rows = [...new Set(all.map((a) => a.parentElement))];
  const pageH = Math.max(document.documentElement.scrollHeight, 1);
  return rows.map((row, index) => {
    const y = Math.round(row.getBoundingClientRect().top + window.scrollY);
    let optimizely = false;
    for (let e = row; e && e !== document.documentElement && !optimizely; e = e.parentElement) {
      optimizely = [...e.attributes].some((a) => /^data-optly/i.test(a.name));
    }
    return {
      index, y, pct: Math.round((y / pageH) * 100), optimizely,
      windows: all.filter((a) => a.parentElement === row).map((a) => {
        const c = a.querySelector(".m-varWindow__content");
        return {
          size: a.classList.contains("-lg") ? "-lg" : a.classList.contains("-md") ? "-md" : "",
          title: ((c && (c.innerText || c.textContent)) || "").replace(/\s+/g, " ").trim().slice(0, 48),
          image: bgOf(a.querySelector(".m-varWindow__image.-desktop")) || bgOf(a.querySelector(".m-varWindow__image.-mobile")),
        };
      }),
    };
  });
}

// Reads the windows of one row (default: the first).
function extractRow(rowIndex = 0) {
  const abs = (u) => { try { return u ? new URL(u.trim(), location.href).href : ""; } catch { return ""; } };
  const bgOf = (e) => {
    if (!e) return "";
    const m = /url\(\s*["']?([^"')]+)/.exec(e.getAttribute("style") || "") || /url\(\s*["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage || "");
    return m ? abs(m[1]) : "";
  };
  const all = [...document.querySelectorAll(".m-varWindow")].filter((a) => !a.closest(".slick-cloned"));
  if (!all.length) return { windows: [], lang: document.documentElement.lang || "" };
  const rows = [...new Set(all.map((a) => a.parentElement))];
  const row = rows[rowIndex] || rows[0];
  const wins = all.filter((a) => a.parentElement === row);
  const cls = (e, re) => ([...(e ? e.classList : [])].find((c) => re.test(c)) || "");
  return {
    lang: document.documentElement.lang || "",
    sc: new URLSearchParams(location.search).get("sc_lang") || "",
    host: location.hostname,
    windows: wins.map((a) => {
      const mob = a.querySelector(".m-varWindow__image.-mobile");
      const desk = a.querySelector(".m-varWindow__image.-desktop");
      const content = a.querySelector(".m-varWindow__content");
      return {
        size: a.classList.contains("-lg") ? "-lg" : a.classList.contains("-md") ? "-md" : "",
        rounded: a.classList.contains("-rounded"),
        deskX: cls(desk, /^-(left|center|right)$/) || "-left", deskY: cls(desk, /^-(top|middle|bottom)$/) || "-middle",
        mobX: cls(mob, /^-(left|center|right)$/) || "-left", mobY: cls(mob, /^-(top|middle|bottom)$/) || "-middle",
        content: content ? content.outerHTML : "",
        href: (a.querySelector("a") || {}).href || "",
        mobile: bgOf(mob), desktop: bgOf(desk),
      };
    }),
  };
}

// Culture of the page as a code like EN-US / ES-US / PL-PL: the sc_lang parameter if present, otherwise the page
// language plus the country from the host (www = US, xx.melaleuca.com, productstore2-xx-preview).
function cultureCode(res) {
  const sc = (res.sc || "").trim();
  if (/^[a-z]{2}[-_][a-z]{2}$/i.test(sc)) return sc.replace("_", "-").toUpperCase();
  const m = /^([a-z]{2})(?:[-_]([A-Za-z]{2}))?/.exec(res.lang || "");
  const h = /^([a-z]{2})\.melaleuca\.com$/i.exec(res.host || "") || /productstore2-(?:uat)?([a-z]{2})/i.exec(res.host || "");
  return m ? `${m[1]}-${m[2] || (h && h[1]) || "US"}`.toUpperCase() : "EN-US";
}

// Open melaleuca.com tabs that have variable windows; asks which when there are several.
async function chooseRowTab(action) {
  const tabs = await chrome.tabs.query({ url: ["https://*.melaleuca.com/*"] });
  if (!tabs.length) { alert("Open a melaleuca.com page first."); return null; }
  const withRow = [];
  for (const t of tabs) {
    try {
      const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: () => document.querySelectorAll(".m-varWindow").length });
      if (r && r.result) withRow.push(t);
    } catch {}
  }
  if (!withRow.length) { alert("None of your open melaleuca.com tabs have variable windows."); return null; }
  return withRow.length === 1 ? withRow[0] : withRow.find((x) => confirm(`${action} from this tab?\n\n${x.title}\n${x.url.replace(/^https:\/\//, "").slice(0, 80)}`)) || null;
}

// Shows the rows found on the page and resolves with the indexes to import (or null if cancelled).
// opts.single: choose exactly one (no "import all"); opts.title / opts.intro override the dialog text.
function pickRows(rows, opts = {}) {
  return new Promise((resolve) => {
    const dlg = $("rowPicker");
    const list = $("rowList");
    $("rowTitle").textContent = opts.title || "Which row?";
    $("rowIntro").textContent = opts.intro || "This page has more than one row of variable windows. Pick the one to import (each becomes its own saved row).";
    $("rowAll").hidden = !!opts.single;
    list.textContent = "";
    let result = null;
    const done = (v) => { result = v; dlg.close(); };
    for (const r of rows) {
      const where = r.pct <= 33 ? "near the top" : r.pct >= 66 ? "near the bottom" : "in the middle";
      const sizes = r.windows.map((w) => (SIZES.find((s) => s[0] === w.size) || SIZES[0])[1].split(" ")[0].toLowerCase()).join(" + ");
      const thumbs = el("div", { className: "rowThumbs" }, ...r.windows.map((w) => {
        const t = el("div", { className: "rowThumb", title: w.title }, el("span", { textContent: w.title || "(no text)" }));
        if (w.image) t.style.backgroundImage = `url("${w.image.replace(/"/g, "%22")}")`;
        return t;
      }));
      list.append(el("button", { className: "rowItem", type: "button", onclick: () => done([r.index]) },
        el("div", { className: "rowHead" },
          el("b", { textContent: `Row ${r.index + 1}` }),
          el("span", { className: "hint", textContent: `${r.windows.length} window${r.windows.length > 1 ? "s" : ""} (${sizes}) · ${where} of the page` }),
          ...(r.optimizely ? [el("span", { className: "tag", textContent: "Optimizely", title: "This row is inside an Optimizely-managed block, so it may be a variation shown to some visitors" })] : [])),
        thumbs));
    }
    $("rowAll").onclick = () => done(rows.map((r) => r.index));
    $("rowCancel").onclick = () => done(null);
    dlg.onclose = () => resolve(result);
    dlg.showModal();
  });
}

async function importFromTab(tabId) {
  try {
    const [lr] = await chrome.scripting.executeScript({ target: { tabId }, func: listRows });
    const rows = (lr && lr.result) || [];
    if (!rows.length) { alert("No variable windows were found on that page."); return; }
    const picks = rows.length === 1 ? [0] : await pickRows(rows);
    if (!picks || !picks.length) return;
    const nm = (u) => u.split("/").pop().split("?")[0];
    const tidy = (html) => { try { return formatHtml(html); } catch { return html; } };
    let last = null;
    for (const idx of picks) {
      const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: extractRow, args: [idx] });
      const res = r && r.result;
      if (!res || !res.windows.length) continue;
      const lang = cultureCode(res);
      last = { id: uid(), name: "Imported " + new Date().toLocaleDateString() + (rows.length > 1 ? ` · row ${idx + 1}` : ""), langs: [lang], updated: Date.now(),
        windows: res.windows.map((x) => ({
          id: uid(), size: x.size, rounded: x.rounded, href: x.href, css: "",
          deskX: x.deskX, deskY: x.deskY, mobX: x.mobX, mobY: x.mobY,
          content: { [lang]: x.content ? tidy(x.content) : DEFAULT_CONTENT },
          img: { [lang]: { ...(x.desktop ? { desktop: { src: x.desktop, name: nm(x.desktop) } } : {}),
                            ...(x.mobile && x.mobile !== x.desktop ? { mobile: { src: x.mobile, name: nm(x.mobile) } } : {}) } },
        })) };
      projects.push(last);
    }
    if (last) switchTo(last);
  } catch (e) {
    alert("Couldn't read that tab: " + (e && e.message || e));
  }
}
$("importTab").addEventListener("click", async () => {
  const t = await chooseRowTab("Import");
  if (t) importFromTab(t.id);
});

// Adds another culture's copy and images to the row being built: windows are matched by position, and each gets
// that culture's content block and images. Shared things (size, link, anchors, CSS) stay as they are.
async function addLanguageFromTab() {
  try {
    const t = await chooseRowTab("Add a language");
    if (!t) return;
    const [lr] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: listRows });
    let rows = (lr && lr.result) || [];
    if (!rows.length) { alert("No variable windows were found on that page."); return; }
    // Prefer rows with the same number of windows as this build (in the same order on the page).
    const same = rows.filter((r) => r.windows.length === P.windows.length);
    if (same.length) rows = same;
    const picks = rows.length === 1 ? [rows[0].index] : await pickRows(rows, {
      single: true,
      title: "Which row is this build?",
      intro: `Pick the row on this page that matches "${P.name}". Its copy and images are added as another language.`,
    });
    if (!picks || !picks.length) return;
    const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: extractRow, args: [picks[0]] });
    const res = r && r.result;
    if (!res || !res.windows.length) { alert("Couldn't read that row."); return; }
    const code = (prompt("Language code for this page's copy (e.g. ES-US, FR-CA, PL-PL)", cultureCode(res)) || "").trim().toUpperCase();
    if (!code) return;
    if (P.langs.includes(code) && !confirm(`${code} already has content in this build. Replace it with this page's copy and images?`)) return;
    if (res.windows.length !== P.windows.length &&
        !confirm(`This row has ${res.windows.length} windows but the build has ${P.windows.length}. Windows are matched by position; ${res.windows.length < P.windows.length ? "the rest keep the first language's copy" : "the extra ones are ignored"}. Continue?`)) return;
    const nm = (u) => u.split("/").pop().split("?")[0];
    const tidy = (html) => { try { return formatHtml(html); } catch { return html; } };
    if (!P.langs.includes(code)) P.langs.push(code);
    P.windows.forEach((w, i) => {
      const x = res.windows[i];
      if (!x) return;
      if (x.content) w.content[code] = tidy(x.content);
      w.img[code] = { ...(x.desktop ? { desktop: { src: x.desktop, name: nm(x.desktop) } } : {}),
                      ...(x.mobile && x.mobile !== x.desktop ? { mobile: { src: x.mobile, name: nm(x.mobile) } } : {}) };
    });
    activeLang = code;
    renderAll();
    save();
  } catch (e) {
    alert("Couldn't read that tab: " + (e && e.message || e));
  }
}

// ---- side panels ----------------------------------------------------------------------------
function select(options, value, onChange) {
  const s = el("select");
  for (const [v, label] of options) s.append(el("option", { value: v, textContent: label, selected: v === value }));
  s.addEventListener("change", () => onChange(s.value));
  return s;
}
const field = (label, control) => el("label", { className: "field" }, el("span", { textContent: label }), control);

function renderPreset() {
  const sel = $("preset");
  sel.textContent = "";
  sel.append(el("option", { value: "", textContent: "Choose a layout…" }));
  for (const [id, label] of PRESETS) sel.append(el("option", { value: id, textContent: label }));
}
$("preset").addEventListener("change", (e) => {
  const pr = PRESETS.find((x) => x[0] === e.target.value);
  e.target.value = "";
  if (!pr) return;
  pr[2].forEach((size, i) => {
    if (!P.windows[i]) P.windows.push(newWindow(size, P.langs[0]));
    P.windows[i].size = size;
  });
  if (P.windows.length > pr[2].length && confirm(`Remove the other ${P.windows.length - pr[2].length} window(s)?`)) P.windows.length = pr[2].length;
  activeWin = Math.min(activeWin, P.windows.length - 1);
  renderAll();
  save();
});

function renderWinTabs() {
  const box = $("winTabs");
  box.textContent = "";
  P.windows.forEach((w, i) => {
    const sizeName = (SIZES.find((s) => s[0] === w.size) || SIZES[0])[1].split(" ")[0];
    box.append(el("button", { className: "lang" + (i === activeWin ? " on" : ""), type: "button", onclick: () => { activeWin = i; renderSide(); } },
      el("b", { textContent: String(i + 1) }), el("small", { textContent: sizeName })));
  });
}
$("addWin").addEventListener("click", () => {
  P.windows.push(newWindow("-md", P.langs[0]));
  activeWin = P.windows.length - 1;
  renderAll(); save();
});
$("dupWin").addEventListener("click", () => {
  const c = JSON.parse(JSON.stringify(W()));
  c.id = uid();
  P.windows.splice(activeWin + 1, 0, c);
  activeWin++;
  renderAll(); save();
});
$("delWin").addEventListener("click", () => {
  if (P.windows.length < 2) return;
  if (!confirm(`Remove window ${activeWin + 1}?`)) return;
  P.windows.splice(activeWin, 1);
  activeWin = Math.min(activeWin, P.windows.length - 1);
  renderAll(); save();
});
function move(d) {
  const j = activeWin + d;
  if (j < 0 || j >= P.windows.length) return;
  [P.windows[activeWin], P.windows[j]] = [P.windows[j], P.windows[activeWin]];
  activeWin = j;
  renderAll(); save();
}
$("moveL").addEventListener("click", () => move(-1));
$("moveR").addEventListener("click", () => move(1));

function renderLangTabs() {
  const box = $("langTabs");
  box.textContent = "";
  for (const code of P.langs) {
    const b = el("button", { className: "lang" + (code === activeLang ? " on" : ""), type: "button", onclick: () => { activeLang = code; renderSide(); schedulePreview(); } },
      document.createTextNode(code));
    if (P.langs.length > 1) {
      b.append(el("span", { className: "x", textContent: "×", title: "Remove this language", onclick: (e) => {
        e.stopPropagation();
        if (!confirm(`Remove ${code}? Its content and images are deleted.`)) return;
        P.langs = P.langs.filter((c) => c !== code);
        for (const w of P.windows) { delete w.content[code]; delete w.img[code]; }
        activeLang = P.langs[0];
        renderAll(); save();
      } }));
    }
    box.append(b);
  }
  box.append(el("button", { className: "lang add", type: "button", textContent: "↧ From tab", title: "Add another culture (e.g. ES-US) by reading the same row from an open melaleuca.com tab", onclick: addLanguageFromTab }));
  box.append(el("button", { className: "lang add", type: "button", textContent: "+ Language", title: "Add a language by hand, starting from the first language's copy", onclick: () => {
    const code = (prompt("Language code (e.g. ES-US, FR-CA, PL-PL)", "ES-US") || "").trim().toUpperCase();
    if (!code || P.langs.includes(code)) return;
    const ref = P.langs[0];
    P.langs.push(code);
    for (const w of P.windows) w.content[code] = w.content[ref] || DEFAULT_CONTENT; // start from the reference copy
    activeLang = code;
    renderAll(); save();
  } }));
}

// ---- images -----------------------------------------------------------------------------------
async function fileToImage(file) {
  if (!/^image\//.test(file.type)) throw new Error("That isn't an image.");
  const bmp = await createImageBitmap(file);
  const max = 2400;
  if (bmp.width <= max && file.size < 1.5 * 1024 * 1024) {
    const src = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    return { src, name: file.name, w: bmp.width, h: bmp.height };
  }
  const scale = Math.min(1, max / bmp.width);
  const cv = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  const png = file.type === "image/png";
  return { src: cv.toDataURL(png ? "image/png" : "image/jpeg", 0.9), name: file.name, w: cv.width, h: cv.height };
}

function imageBox(slot, title, hint) {
  const w = W();
  const own = imgOf(w)[slot];
  const shown = own || (slot === "mobile" ? imgOf(w).desktop : null) || (activeLang !== P.langs[0] ? (imgOf(w, P.langs[0])[slot] || imgOf(w, P.langs[0]).desktop) : null);
  const box = el("div", { className: "imgBox" });
  const thumb = el("div", { className: "thumb" });
  if (shown) thumb.style.backgroundImage = `url("${shown.src.replace(/"/g, "%22")}")`;
  const meta = el("div", { className: "meta" },
    el("b", { textContent: title }),
    document.createTextNode(own ? own.name + (own.w ? ` · ${own.w}×${own.h}` : "") : shown ? "using " + (slot === "mobile" && !own ? "the desktop image" : P.langs[0] + " image") : hint));
  box.append(el("div", { className: "top2" }, thumb, meta));

  const set = (img) => { imgOf(W())[slot] = img; renderImages(); schedulePreview(); save(); };
  const file = el("input", { type: "file", accept: "image/*", hidden: true });
  file.addEventListener("change", async () => {
    try { if (file.files[0]) set(await fileToImage(file.files[0])); } catch (e) { alert(e.message); }
  });
  const url = el("input", { type: "text", placeholder: "…or paste an https image URL", spellcheck: false });
  const row = el("div", { className: "row" },
    el("button", { className: "small", type: "button", textContent: "Choose file…", onclick: () => file.click() }), file,
    url,
    el("button", { className: "small", type: "button", textContent: "Use URL", onclick: () => {
      const u = url.value.trim();
      if (!/^https:\/\//i.test(u)) { alert("Paste an https:// image URL."); return; }
      set({ src: u, name: u.split("/").pop().split("?")[0] });
    } }));
  if (own) row.append(el("button", { className: "small danger", type: "button", textContent: "Clear", onclick: () => set(undefined) }));
  box.append(row);

  const px = slot === "desktop" ? ["deskX", "deskY"] : ["mobX", "mobY"];
  box.append(el("div", { className: "grid2" },
    field("Anchor ←→", select(POS_X, w[px[0]], (v) => { w[px[0]] = v; schedulePreview(); save(); })),
    field("Anchor ↑↓", select(POS_Y, w[px[1]], (v) => { w[px[1]] = v; schedulePreview(); save(); }))));

  for (const t of ["dragenter", "dragover"]) box.addEventListener(t, (e) => { e.preventDefault(); box.classList.add("drag"); });
  for (const t of ["dragleave", "drop"]) box.addEventListener(t, () => box.classList.remove("drag"));
  box.addEventListener("drop", async (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) { try { set(await fileToImage(f)); } catch (err) { alert(err.message); } }
  });
  return box;
}
function renderImages() {
  const box = $("imageFields");
  box.textContent = "";
  box.append(
    imageBox("desktop", "Desktop image (≥ 992px)", "Drop a file, choose one, or paste a URL"),
    imageBox("mobile", "Mobile image (< 992px)", "Optional: the desktop image is used when empty"));
}

function renderWindowFields() {
  const w = W();
  const box = $("winFields");
  box.textContent = "";
  const link = el("input", { type: "text", autocomplete: "off", spellcheck: false, placeholder: "https://www.melaleuca.com/…" });
  link.value = w.href || "";
  link.addEventListener("input", () => { w.href = link.value; schedulePreview(); save(); });
  box.append(
    field("Size", select(SIZES, w.size, (v) => { w.size = v; schedulePreview(); save(); renderWinTabs(); })),
    field("Link (optional)", link),
    el("label", { className: "field check" },
      Object.assign(el("input", { type: "checkbox" }), { checked: !!w.rounded, onchange: (e) => { w.rounded = e.target.checked; schedulePreview(); save(); } }),
      el("span", { textContent: "Rounded corners (-rounded)" })));
}

function renderSide() {
  renderWinTabs();
  renderLangTabs();
  renderImages();
  renderWindowFields();
  if (editor) renderCode();
}

// ---- content HTML + CSS (per window) ---------------------------------------------------------------
// The editor holds the window's content block for the active language. A language with no content of its own
// shows (and renders) the first language's until you edit it.
let editor = null;
let editorKey = "";

const contentNow = () => {
  const w = W();
  return (w.content[activeLang] || "").trim() ? w.content[activeLang] : (w.content[P.langs[0]] || DEFAULT_CONTENT);
};

function syncEditor() {
  if (!editor) return;
  const w = W();
  const key = w.id + "|" + activeLang;
  const want = contentNow();
  if (editorKey !== key || editor.getValue() !== want) { editor.setValue(want, key); editorKey = key; }
  const ref = P.langs[0];
  $("copyFromRef").hidden = activeLang === ref;
  $("copyFromRef").textContent = `Copy from ${ref}`;
}

function onHtmlEdit(value) {
  W().content[activeLang] = value;
  schedulePreview();
  save();
}

function renderCode() {
  $("codeTitle").textContent = `window ${activeWin + 1} · ${activeLang}`;
  $("winCss").value = W().css || "";
  syncEditor();
}

async function loadClasses() {
  const status = $("classStatus");
  status.textContent = "Reading app.css…";
  const idx = await loadClassIndex(S.stylesheets).catch(() => null);
  if (!idx || !idx.size) { status.textContent = "Couldn't read the stylesheet, so class suggestions are off."; return; }
  setClassIndex(idx);
  status.textContent = `${[...idx.keys()].filter((k) => !k.includes(":")).length.toLocaleString()} classes from app.css`;
}

function initCode() {
  editor = createEditor($("htmlEditor"), {
    onChange: onHtmlEdit,
    onSave: (msg) => { if (msg) $("classStatus").textContent = msg; },
    placeholderText: "Paste or write the window's content block (<div class=\"m-varWindow__content …\">…</div>)",
  });
  $("fmtHtml").addEventListener("click", () => { const err = editor.format(); if (err) $("classStatus").textContent = err; });
  $("resetHtml").addEventListener("click", () => {
    if (!confirm("Replace this window's content with the starter block?")) return;
    W().content[activeLang] = DEFAULT_CONTENT;
    syncEditor(); schedulePreview(); save();
  });
  $("copyFromRef").addEventListener("click", () => {
    const ref = W().content[P.langs[0]] || DEFAULT_CONTENT;
    W().content[activeLang] = ref;
    syncEditor(); schedulePreview(); save();
  });
  $("winCss").addEventListener("input", (e) => { W().css = e.target.value; schedulePreview(); save(); });
  $("copyCss").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    const css = exportCss(P);
    try { await navigator.clipboard.writeText(css || "/* no custom CSS */"); b.textContent = css ? "Copied ✓" : "No CSS yet"; }
    catch { b.textContent = "Couldn't copy"; }
    setTimeout(() => (b.textContent = "Copy CSS (all windows)"), 1500);
  });
  loadClasses();
  renderCode();
}

// ---- preview ----------------------------------------------------------------------------------
let previewTimer = 0;
function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(renderPreview, 200);
}

function renderChips() {
  const box = $("devChips");
  box.textContent = "";
  for (const d of S.devices) {
    const off = S.hidden.includes(d.name);
    box.append(el("button", { className: "chip" + (off ? "" : " on"), type: "button", textContent: `${d.name} ${d.width}`, onclick: () => {
      S.hidden = off ? S.hidden.filter((n) => n !== d.name) : [...S.hidden, d.name];
      saveSettings(S);
      renderChips(); renderPreview();
    } }));
  }
}

const results = new Map(); // device name -> { issues, info }

function renderPreview() {
  const box = $("tiles");
  const lang = activeLang;
  const devs = S.devices.filter((d) => !S.hidden.includes(d.name));
  box.textContent = "";
  results.clear();
  const avail = Math.max(280, box.clientWidth - 30);
  for (const d of devs) {
    const scale = Math.min(1, avail / d.width);
    const head = el("div", { className: "tileHead" }, el("b", { textContent: d.name }), el("span", { textContent: d.width + "px" }));
    const issues = el("ul", { className: "issues", hidden: true });
    const scaler = el("div", { className: "scaler" });
    const frame = el("div", { style: `width:${d.width * scale}px;overflow:hidden` }, scaler);
    const tile = el("div", { className: "tile" }, head, frame, issues);
    const iframe = el("iframe", { width: d.width, height: 200, title: d.name + " " + d.width });
    iframe.style.width = d.width + "px";
    scaler.append(iframe);
    box.append(tile);
    iframe.addEventListener("load", async () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      doc.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); });
      try { await doc.fonts.ready; } catch {}
      // images in the windows are CSS backgrounds, so layout doesn't depend on them
      const h = Math.ceil(doc.documentElement.scrollHeight);
      iframe.height = h;
      iframe.style.height = h + "px";
      scaler.style.transform = `scale(${scale})`;
      frame.style.height = Math.ceil(h * scale) + "px";
      const res = analyze(doc, d);
      results.set(d.name, res);
      head.querySelector(".tag")?.remove();
      head.append(el("span", { className: "tag " + (res.issues.length ? "bad" : "ok"), textContent: res.issues.length ? res.issues.length + " issue" + (res.issues.length > 1 ? "s" : "") : "OK" }),
        el("span", { className: "hint", textContent: "windows " + res.info.join(" · ") }));
      tile.classList.toggle("hit", !!res.issues.length);
      issues.hidden = !res.issues.length;
      issues.textContent = "";
      for (const i of res.issues) issues.append(el("li", { textContent: i }));
      summarize(devs);
    });
    iframe.srcdoc = buildDoc(P, lang, S);
  }
  summarize(devs);
}

function summarize(devs) {
  const s = $("summary");
  const probs = [];
  P.windows.forEach((w, i) => {
    const t = pick(w, activeLang, P.langs);
    if (!t.desktop) probs.push(`Window ${i + 1} has no desktop image`);
    else if (!t.ownDesktop && activeLang !== P.langs[0]) probs.push(`Window ${i + 1} uses the ${P.langs[0]} image in ${activeLang}`);
    if (!textOf(t.content)) probs.push(`Window ${i + 1} has no copy`);
    if (!/m-varWindow__content/.test(t.content)) probs.push(`Window ${i + 1}: the content block has no m-varWindow__content wrapper`);
  });
  const total = P.windows.reduce((n, w) => n + (SIZE_PX[w.size] || 270), 0);
  const done = devs.filter((d) => results.has(d.name));
  const bad = done.filter((d) => results.get(d.name).issues.length);
  const parts = [`<b>${esc(P.name)}</b> · ${esc(activeLang)} · ${P.windows.length} window${P.windows.length > 1 ? "s" : ""} (${total}px of the 1150px row)`];
  if (done.length === devs.length && devs.length) parts.push(bad.length ? `<span class="bad">Text problems at ${bad.map((d) => d.name).join(", ")}</span>` : `<span class="ok">Text fits at every size</span>`);
  if (probs.length) parts.push(`<span class="bad">${esc(probs.join(" · "))}</span>`);
  s.innerHTML = parts.join(" &nbsp;|&nbsp; ");
}

// ---- toolbar / output / settings ----------------------------------------------------------------
$("expansion").addEventListener("change", (e) => { S.expansion = e.target.value; saveSettings(S); renderPreview(); });
$("outlines").addEventListener("change", (e) => { S.outlines = e.target.checked; saveSettings(S); renderPreview(); });
$("reload").addEventListener("click", renderPreview);
window.addEventListener("resize", () => { clearTimeout(window.__vwr); window.__vwr = setTimeout(renderPreview, 250); });

$("copyHtml").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(exportHtml(P, activeLang)); b.textContent = "Copied ✓"; }
  catch { b.textContent = "Couldn't copy"; }
  setTimeout(() => (b.textContent = "Copy HTML (this language)"), 1500);
});

function renderSettings() {
  $("setCss").value = S.stylesheets.join("\n");
  $("setBase").value = S.baseHref;
  $("expansion").value = S.expansion;
  $("outlines").checked = !!S.outlines;
}
$("setSave").addEventListener("click", () => {
  S.stylesheets = $("setCss").value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  S.baseHref = $("setBase").value.trim() || DEFAULT_SETTINGS.baseHref;
  saveSettings(S);
  renderPreview();
});
$("setReset").addEventListener("click", () => {
  S.stylesheets = [...DEFAULT_SETTINGS.stylesheets];
  S.baseHref = DEFAULT_SETTINGS.baseHref;
  saveSettings(S);
  renderSettings();
  renderPreview();
});

// side panel resize
(() => {
  const sp = $("splitter");
  let drag = false;
  sp.addEventListener("mousedown", (e) => { drag = true; sp.classList.add("drag"); e.preventDefault(); });
  window.addEventListener("mousemove", (e) => { if (drag) document.documentElement.style.setProperty("--side", Math.min(720, Math.max(300, e.clientX)) + "px"); });
  window.addEventListener("mouseup", () => { if (drag) { drag = false; sp.classList.remove("drag"); renderPreview(); } });
})();

function renderAll() {
  renderProjects();
  renderSide();
  renderChips();
  renderSettings();
  renderPreview();
}

// ---- start --------------------------------------------------------------------------------------
(async () => {
  renderPreset();
  projects = ((await kvGet("projects")) || []).map(migrate);
  if (!projects.length) projects = [newProject("Home page row")];
  const cur = await kvGet("current");
  P = projects.find((p) => p.id === cur) || projects[0];
  activeLang = P.langs[0];
  renderAll();
  initCode();
  installAgentApi({
    S: () => S, P: () => P, activeLang: () => activeLang, results: () => results,
    saveSettings, renderSettings, renderChips, renderPreview,
    addProject: (p) => { projects.push(p); switchTo(p); },
  });
  resolveReady();
  const m = /import-tab=(\d+)/.exec(location.hash);
  if (m) {
    history.replaceState(null, "", location.pathname);
    importFromTab(Number(m[1]));
  }
})();
