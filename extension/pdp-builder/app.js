// Product Detail Page Builder: a tree of nested components on the left, the selected component's fields in the
// middle, and a live preview of the product page's long description at several widths on the right.
import { COMPONENTS } from "./components.js";
import { createRoot, createNode, addChild, removeNode, moveNode, duplicateNode, unwrapNode, wrapContent, find, count, normalize, walk } from "./tree.js";
import { SLOT_KEYS } from "./components.js";
import { renderTree, exportHtml, buildDoc } from "./render.js";
import { currentMode } from "./modes.js";
import * as store from "./store.js";
import { viewportWidth } from "../banner-preview/viewport.js";
import { THEMES, emptyThemes, normalizeThemes, themeStylesheets, themeNames } from "./themes.js";
import { createEditor, setClassIndex } from "../banner-preview/editor.js";
import { setupClassIndex } from "../banner-preview/class-css.js";

const $ = (id) => document.getElementById(id);
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((x) => x != null && x !== false));
  return e;
};

// ---- state ------------------------------------------------------------------------------------------
const mode = currentMode(); // the product page builder, or the landing page builder (same code, different page)
const { sampleTree } = await mode.loadSample();
/** A component's definition; the page root is worded for the mode (a product page's About section or a landing page's top). */
const defOf = (node) => (node.type === "page" ? { ...COMPONENTS.page, label: mode.rootLabel, hint: mode.rootHint } : COMPONENTS[node.type]);
/** Stylesheets of the Brand Themes picked for this build; landing pages have no themes. */
const themeSheets = () => (mode.themes ? themeStylesheets(current.themes) : []);
let settings = store.loadSettings();
let projects = store.listProjects();
let current = null; // { id, name, tree }
let selectedId = null;
let saveTimer = null;
let previewTimer = null;
const tiles = []; // { device, iframe, scaler, head, ready }
const editors = []; // the code editors in the inspector, rebuilt with it

const plain = (html) => String(html || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// ---- projects ---------------------------------------------------------------------------------------
function persistList() { store.saveProjectList(projects); }

function createProject(name, tree, themes = emptyThemes()) {
  const id = store.newProjectId();
  projects.push({ id, name });
  persistList();
  store.saveProject(id, { name, tree, themes });
  return id;
}

function openProject(id) {
  const data = store.loadProject(id);
  if (!data) return;
  current = { id, name: data.name, tree: normalize(data.tree), themes: normalizeThemes(data.themes) };
  selectedId = current.tree.id;
  store.setLastProject(id);
  fillProjectSelect();
  renderAll();
}

function fillProjectSelect() {
  const sel = $("projSel");
  sel.replaceChildren(...projects.map((p) => el("option", { value: p.id, selected: current && p.id === current.id }, p.name)));
}

function setStatus(text) { $("saveStatus").textContent = text; }

function changed({ tree = true, inspector = false } = {}) {
  if (tree) renderTreeUI();
  if (inspector) renderInspector();
  $("nodeCount").textContent = count(current.tree) + " components";
  schedulePreview();
  setStatus("Saving…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const ok = store.saveProject(current.id, { name: current.name, tree: current.tree, themes: current.themes });
    setStatus(ok ? "Saved" : "Couldn't save (browser storage is blocked)");
  }, 400);
}

// ---- structure tree ---------------------------------------------------------------------------------
function summary(node) {
  const f = node.fields;
  switch (node.type) {
    case "richtext": case "cbRte": return plain(f.description).slice(0, 32);
    case "cb1": return node.params.layoutGrid;
    case "cbImage": return f.alt || (f.image ? "image" : "no image yet");
    case "benefits": return plain(f.formattedTitle).slice(0, 24) || node.params.columns + " per row";
    case "benefitItem": return f.alt || plain(f.description).slice(0, 24);
    default: return "";
  }
}

// ---- editing the structure (used by the row buttons, the inspector buttons and the Delete key) -------
function moveById(id, delta) {
  if (!moveNode(current.tree, id, delta)) return;
  selectedId = id;
  changed({ inspector: true });
}

function duplicateById(id) {
  const copy = duplicateNode(current.tree, id);
  if (!copy) return;
  selectedId = copy.id;
  changed({ inspector: true });
}

function removeById(id) {
  const hit = find(current.tree, id);
  if (!hit?.parent) return; // the page root stays
  const n = count(hit.node);
  const what = COMPONENTS[hit.node.type].label;
  if (n > 1 && !confirm(`Remove this ${what} and the ${n - 1} component(s) inside it?` + (hit.node.type === "widthControl" ? "\n\n(To drop only the container and keep what's inside, use “Remove container, keep contents”.)" : ""))) return;
  const siblings = hit.parent.slots[hit.slotKey];
  const next = siblings[hit.index + 1] || siblings[hit.index - 1] || hit.parent;
  removeNode(current.tree, id);
  if (selectedId === id || !find(current.tree, selectedId)) selectedId = next.id;
  changed({ inspector: true });
}

const rowBtn = (label, title, onClick, disabled) =>
  el("button", { class: "rowBtn", title, disabled: !!disabled, onclick: (e) => { e.stopPropagation(); onClick(); } }, label);

function nodeEl(node, pos = null) {
  const def = defOf(node);
  // Move / duplicate / remove sit on the row (shown on hover and on the selected row); the page root has none.
  const actions = pos ? el("span", { class: "nodeActions" },
    rowBtn("▲", "Move up", () => moveById(node.id, -1), pos.index === 0),
    rowBtn("▼", "Move down", () => moveById(node.id, 1), pos.index === pos.length - 1),
    rowBtn("⧉", "Duplicate", () => duplicateById(node.id)),
    rowBtn("✕", "Remove (Delete key)", () => removeById(node.id))) : null;
  const row = el("div", { class: "nodeRow" + (node.id === selectedId ? " selected" : ""), role: "treeitem", "data-id": node.id, onclick: () => select(node.id) },
    el("span", { class: "nodeIcon" }, def.icon),
    el("span", { class: "nodeLabel" }, def.label, el("small", {}, summary(node))),
    actions);
  const wrap = el("div", { class: "node" }, row);
  for (const slot of def.slots) {
    const list = node.slots[slot.key] || [];
    const add = el("select", { title: "Add a component here", onchange: (e) => {
      const type = e.target.value;
      if (!type) return;
      const child = addChild(current.tree, node.id, slot.key, type);
      selectedId = child.id;
      changed({ inspector: true });
    } },
      el("option", { value: "" }, "＋ Add…"),
      ...slot.allow.map((t) => el("option", { value: t }, COMPONENTS[t].label)));
    wrap.append(el("div", { class: "slot" },
      el("div", { class: "slotHead" }, el("span", {}, slot.label), add),
      list.length ? list.map((c, index) => nodeEl(c, { index, length: list.length })) : el("div", { class: "empty" }, "Empty")));
  }
  return wrap;
}

function renderTreeUI() { $("tree").replaceChildren(nodeEl(current.tree)); }

function select(id) {
  if (!find(current.tree, id)) return;
  selectedId = id;
  renderTreeUI();
  renderInspector();
  highlightSelection();
  // keep the chosen row in view
  $("tree").querySelector(".nodeRow.selected")?.scrollIntoView({ block: "nearest" });
}

// ---- inspector --------------------------------------------------------------------------------------
function control(def, store_, onChange) {
  const val = store_[def.key];
  const note = def.renders === false ? "not previewed" : def.note || "";
  if (def.type === "checkbox") {
    return el("label", { class: "check" },
      el("input", { type: "checkbox", checked: !!val, onchange: (e) => { store_[def.key] = e.target.checked; onChange(); } }),
      el("span", {}, def.label, note ? el("small", {}, note) : null));
  }
  let input;
  if (def.type === "select") {
    input = el("select", { onchange: (e) => { store_[def.key] = e.target.value; onChange(); } },
      def.options.map((o) => el("option", { value: o, selected: String(val) === o }, o)));
  } else if (def.type === "html") {
    // The same code editor as the banner tool: class suggestions, hover info, the right-click size menu (Ctrl+Alt+↑/↓), tag checks.
    const box = el("div", { class: "editorBox" });
    const editor = createEditor(box, {
      placeholderText: "",
      onChange: (text) => { store_[def.key] = text; onChange(); },
      onSave: (msg) => setStatus(msg || "Saved automatically"),
    });
    editor.setValue(val ?? "", null);
    editors.push(editor);
    return el("div", { class: "field" }, el("span", {}, def.label, note ? el("span", { class: "hint" }, " · " + note) : null,
      el("span", { class: "hint" }, " · right-click a class for larger / smaller values")), box);
  } else {
    input = el("input", { type: "text", spellcheck: "false", placeholder: def.type === "url" ? "https://…" : "", oninput: (e) => { store_[def.key] = e.target.value; onChange(); } });
    input.value = val ?? "";
  }
  return el("label", { class: "field" }, el("span", {}, def.label, note ? el("span", { class: "hint" }, " · " + note) : null), input);
}

function renderInspector() {
  const hit = find(current.tree, selectedId);
  if (!hit) return;
  const { node, parent } = hit;
  const def = defOf(node);
  $("selTitle").textContent = def.label;
  $("selHint").textContent = def.hint;
  $("selUp").disabled = !parent || hit.index === 0;
  $("selDown").disabled = !parent || hit.index === parent.slots[hit.slotKey].length - 1;
  $("selDup").disabled = !parent;
  $("selDel").disabled = !parent;
  // A container can be dropped while keeping what's in it; the page root can be wrapped in one.
  const contents = node.slots[SLOT_KEYS.page] || [];
  $("selUnwrap").hidden = !(parent && node.type === "widthControl");
  $("selWrap").hidden = !(!parent && contents.length && !(contents.length === 1 && contents[0].type === "widthControl"));
  const treeToo = () => changed({}); // summaries in the tree change with the text
  for (const e of editors.splice(0)) e.destroy();
  $("fieldsBox").replaceChildren(...[
    def.fields.length ? el("div", { class: "group" }, "Content (datasource fields)") : null,
    ...def.fields.map((f) => control(f, node.fields, treeToo))].filter(Boolean));
  $("paramsBox").replaceChildren(...[
    def.params.length ? el("div", { class: "group" }, "Options (rendering parameters)") : null,
    ...def.params.map((p) => control(p, node.params, treeToo))].filter(Boolean));
  $("wrapClass").value = node.wrapper.className || "";
  $("wrapBg").value = node.wrapper.background || "";
  $("wrapperBox").open = !!(node.wrapper.className || node.wrapper.background);
}

function selected() { return find(current.tree, selectedId); }

// ---- preview ----------------------------------------------------------------------------------------
function tileScale(d) {
  const avail = $("tiles").clientWidth - 18;
  return Math.max(0.1, Math.min(1, avail / d.width));
}

function sizeTile(t) {
  const doc = t.iframe.contentDocument;
  if (!doc || !doc.body) return;
  const h = Math.max(120, doc.documentElement.scrollHeight);
  const s = tileScale(t.device);
  t.iframe.style.height = h + "px";
  t.iframe.style.transform = `scale(${s})`;
  t.scaler.style.width = Math.round(t.device.width * s) + "px";
  t.scaler.style.height = Math.round(h * s) + "px";
}

function highlightSelection() {
  const css = selectedId ? `[data-pdp="${selectedId}"]{outline:2px solid #16a34a !important;outline-offset:-2px}` : "";
  for (const t of tiles) {
    const style = t.iframe.contentDocument?.getElementById("pdp-selection");
    if (style) style.textContent = css;
  }
}

function updateTile(t) {
  const doc = t.iframe.contentDocument;
  const root = doc?.getElementById("pdp-root");
  if (!root) return;
  root.innerHTML = renderTree(current.tree, { preview: true });
  highlightSelection();
  sizeTile(t);
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => tiles.forEach((t) => t.ready && updateTile(t)), 120);
}

function buildTiles() {
  tiles.length = 0;
  const box = $("tiles");
  box.replaceChildren();
  for (const d of settings.devices.filter((x) => settings.shown.includes(x.width))) {
    const iframe = el("iframe", { title: `${d.name} ${d.width}` });
    iframe.style.width = viewportWidth(d.width) + "px";
    const scaler = el("div", { class: "scaler" }, iframe);
    const head = el("div", { class: "tileHead" }, el("b", {}, `${d.name} · ${d.width}px`));
    const t = { device: d, iframe, scaler, ready: false };
    box.append(el("div", { class: "tile" }, head, scaler));
    tiles.push(t);
    iframe.addEventListener("load", () => {
      t.ready = true;
      const doc = iframe.contentDocument;
      doc.addEventListener("click", (e) => {
        const hit = e.target.closest?.("[data-pdp]");
        if (hit) { e.preventDefault(); select(hit.getAttribute("data-pdp")); }
      });
      if (window.ResizeObserver) new ResizeObserver(() => sizeTile(t)).observe(doc.body);
      updateTile(t);
    });
    iframe.srcdoc = buildDoc(renderTree(current.tree, { preview: true }), { ...settings, stylesheets: [...settings.stylesheets, ...themeSheets()], contained: mode.contained });
  }
}

function buildChips() {
  $("devChips").replaceChildren(...settings.devices.map((d) => {
    const on = settings.shown.includes(d.width);
    return el("button", { class: "chip" + (on ? " on" : ""), title: `Show or hide the ${d.width}px preview`, onclick: () => {
      settings.shown = on ? settings.shown.filter((w) => w !== d.width) : [...settings.shown, d.width];
      store.saveSettings(settings);
      buildChips();
      buildTiles();
    } }, `${d.name} ${d.width}`);
  }));
}

// ---- toolbar actions --------------------------------------------------------------------------------
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); setStatus(label + " copied"); }
  catch {
    const ta = el("textarea", {}); ta.value = text; document.body.append(ta); ta.select();
    try { document.execCommand("copy"); setStatus(label + " copied"); } catch { setStatus("Couldn't copy"); }
    ta.remove();
  }
}

function download(name, text) {
  const a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "application/json" })), download: name });
  document.body.append(a); a.click(); a.remove();
}

function wire() {
  $("projSel").addEventListener("change", (e) => openProject(e.target.value));
  $("projNew").addEventListener("click", () => {
    const name = prompt("Name for the new build:", mode.newName);
    if (name) openProject(createProject(name, createRoot()));
  });
  $("projSample").addEventListener("click", () => openProject(createProject(mode.sampleName, sampleTree())));
  $("projDup").addEventListener("click", () => {
    const name = prompt("Name for the copy:", current.name + " copy");
    if (name) openProject(createProject(name, JSON.parse(JSON.stringify(current.tree)), JSON.parse(JSON.stringify(current.themes))));
  });
  $("projRename").addEventListener("click", () => {
    const name = prompt("New name:", current.name);
    if (!name) return;
    current.name = name;
    projects.find((p) => p.id === current.id).name = name;
    persistList(); fillProjectSelect(); changed({ tree: false });
  });
  $("projDel").addEventListener("click", () => {
    if (!confirm(`Delete "${current.name}"? This can't be undone (Export first to keep a copy).`)) return;
    store.deleteProject(current.id);
    projects = projects.filter((p) => p.id !== current.id);
    persistList();
    if (projects.length) openProject(projects[0].id); else openProject(createProject(mode.newName, createRoot()));
  });
  $("exportBtn").addEventListener("click", () => download(current.name.replace(/[^\w-]+/g, "-") + `.${mode.id}.json`, JSON.stringify({ kind: mode.kind, version: 1, name: current.name, tree: current.tree, themes: current.themes }, null, 2)));
  $("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.kind !== mode.kind) throw new Error(mode.id === "landing" ? "Not a landing page build file" : "Not a PDP build file");
      openProject(createProject(data.name || file.name, normalize(data.tree), normalizeThemes(data.themes)));
    } catch (err) { alert("Couldn't open that file: " + err.message); }
  });

  $("selUp").addEventListener("click", () => moveById(selectedId, -1));
  $("selDown").addEventListener("click", () => moveById(selectedId, 1));
  $("selDup").addEventListener("click", () => duplicateById(selectedId));
  $("selDel").addEventListener("click", () => removeById(selectedId));
  $("selUnwrap").addEventListener("click", () => {
    const hit = selected();
    if (!hit?.parent) return;
    const first = unwrapNode(current.tree, hit.node.id);
    selectedId = first ? first.id : hit.parent.id;
    changed({ inspector: true });
  });
  $("selWrap").addEventListener("click", () => {
    selectedId = wrapContent(current.tree).id;
    changed({ inspector: true });
  });
  // Delete removes the selected component, unless the cursor is in a field or editor.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Delete" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable], .editorBox")) return;
    e.preventDefault();
    removeById(selectedId);
  });
  $("wrapClass").addEventListener("input", (e) => { selected().node.wrapper.className = e.target.value; changed({ tree: false }); });
  $("wrapBg").addEventListener("input", (e) => { selected().node.wrapper.background = e.target.value; changed({ tree: false }); });

  $("copyHtml").addEventListener("click", () => copyText(exportHtml(current.tree), "HTML"));
  $("copyJson").addEventListener("click", () => copyText(JSON.stringify(current.tree, null, 2), "Tree"));

  $("setCss").value = settings.stylesheets.join("\n");
  $("setBase").value = settings.baseHref;
  $("setSave").addEventListener("click", () => {
    settings.stylesheets = $("setCss").value.split("\n").map((s) => s.trim()).filter(Boolean);
    settings.baseHref = $("setBase").value.trim() || store.DEFAULT_SETTINGS.baseHref;
    store.saveSettings(settings);
    buildTiles();
  });
  $("setReset").addEventListener("click", () => {
    settings = { ...settings, stylesheets: store.DEFAULT_SETTINGS.stylesheets, baseHref: store.DEFAULT_SETTINGS.baseHref };
    store.saveSettings(settings);
    $("setCss").value = settings.stylesheets.join("\n");
    $("setBase").value = settings.baseHref;
    buildTiles();
  });
  $("reload").addEventListener("click", buildTiles);
  let customTimer = null;
  $("themeCustom").addEventListener("input", (e) => {
    current.themes.custom = e.target.value;
    updateThemeSummary();
    clearTimeout(customTimer);
    customTimer = setTimeout(() => { buildTiles(); changed({ tree: false }); }, 600);
  });
  if (window.ResizeObserver) new ResizeObserver(() => tiles.forEach(sizeTile)).observe($("tiles"));
}

function renderThemes() {
  $("pageSettings").hidden = !mode.themes; // landing pages have no Brand Themes
  if (!mode.themes) return;
  const box = $("themesBox");
  box.replaceChildren(...THEMES.map((t) => el("label", { class: "check" },
    el("input", { type: "checkbox", checked: current.themes.selected.includes(t.id), onchange: (e) => {
      const set = new Set(current.themes.selected);
      if (e.target.checked) set.add(t.id); else set.delete(t.id);
      current.themes.selected = THEMES.filter((x) => set.has(x.id)).map((x) => x.id);
      themesChanged();
    } }),
    el("span", {}, t.name, el("small", {}, t.note)))));
  $("themeCustom").value = current.themes.custom;
  updateThemeSummary();
  $("pageSettings").open = themeStylesheets(current.themes).length > 0; // closed unless a theme is on
}

function updateThemeSummary() {
  const names = themeNames(current.themes);
  const total = themeStylesheets(current.themes).length;
  $("pageSettingsHint").textContent = total ? `· ${total} theme${total > 1 ? "s" : ""} on` : "";
  const extra = themeStylesheets(current.themes).length - names.length;
  $("themeSummary").textContent = names.length || extra
    ? "Select on the PDP item (Brand Theme): " + (names.join("; ") || "none of the listed themes") + (extra ? ` · plus ${extra} custom stylesheet${extra > 1 ? "s" : ""}` : "")
    : "No theme selected.";
}

function themesChanged() {
  updateThemeSummary();
  buildTiles();
  changed({ tree: false });
}

function renderAll() {
  renderTreeUI();
  renderThemes();
  renderInspector();
  $("nodeCount").textContent = count(current.tree) + " components";
  buildChips();
  buildTiles();
  setStatus("");
}

// ---- start ------------------------------------------------------------------------------------------
wire();
// The site's class list for suggestions. Inside the extension it reads app.css directly; on a web page it uses the saved copy
// (shared with the banner tool) or asks for one.
setupClassIndex({ statusEl: $("classStatus"), urls: settings.stylesheets, apply: setClassIndex }).catch(() => {});
if (!projects.length) {
  openProject(createProject(mode.sampleName, sampleTree()));
} else {
  const last = store.lastProject();
  openProject(projects.some((p) => p.id === last) ? last : projects[0].id);
}

// A small handle for scripts and tests: read or replace the current tree.
window.pdpBuilder = {
  getTree: () => current.tree,
  setTree: (t) => { current.tree = normalize(t); selectedId = current.tree.id; changed({ inspector: true }); },
  html: () => exportHtml(current.tree),
  select,
  /** Saves a build (from an exported .pdp.json or built by a script) as a new project and opens it. */
  importBuild: (data) => openProject(createProject(data.name || "Imported build", normalize(data.tree), normalizeThemes(data.themes))),
  walk: (fn) => walk(current.tree, fn),
  createNode,
};
