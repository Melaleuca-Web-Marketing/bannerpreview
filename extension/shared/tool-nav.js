// The tool switcher: the logo in the top-left of every builder page becomes a menu of all the builders.
// Each page loads it with <script type="module"> and calls installToolNav(). It wraps the page's existing
// ".brand .logo" element instead of replacing it, so a page that rewrites the logo text keeps working.

export const NAV_TOOLS = [
  { id: "banner", logo: "CB", name: "Category banner", desc: "A category page banner", href: "banner-preview/index.html", color: "#22c55e" },
  { id: "mixin", logo: "MI", name: "Mix-in ad", desc: "A card in the product grid", href: "banner-preview/index.html?tool=mixin", color: "#a855f7" },
  { id: "hero", logo: "HS", name: "Hero slide", desc: "A home page carousel slide", href: "banner-preview/index.html?tool=hero", color: "#f97316" },
  { id: "varwindow", logo: "VW", name: "Variable windows", desc: "A row of promotional windows", href: "var-window/index.html", color: "#38bdf8" },
  { id: "pdp", logo: "PDP", name: "Product detail page", desc: "Build a long description from components", href: "pdp-builder/index.html", color: "#14b8a6" },
  { id: "landing", logo: "LP", name: "Landing page", desc: "The top section of a category page, from components", href: "landing-builder/index.html", color: "#f59e0b" },
];

/** Which tool a page is, from its path and query string. */
export function currentToolId(pathname, search = "") {
  if (/\/var-window\//.test(pathname)) return "varwindow";
  if (/\/pdp-builder\//.test(pathname)) return "pdp";
  if (/\/landing-builder\//.test(pathname)) return "landing";
  const tool = new URLSearchParams(search).get("tool");
  return tool === "mixin" || tool === "hero" ? tool : "banner";
}

const CSS = `
.toolNav { position: relative; display: inline-flex; }
.toolNav .logo { cursor: pointer; }
.toolNav .logo:focus-visible { outline: 2px solid var(--accent, #22c55e); outline-offset: 2px; }
.toolNav .navCaret { position: absolute; right: -5px; bottom: -5px; width: 16px; height: 16px; border-radius: 50%; display: grid; place-items: center;
  font-size: 9px; line-height: 1; pointer-events: none; color: var(--text, #0f172a); background: var(--bg-end, var(--panel, #fff)); border: 1px solid var(--border, var(--line, #cbd5e1)); }
.navMenu { position: absolute; top: calc(100% + 10px); left: 0; z-index: 2147483000; min-width: 290px; padding: 6px; border-radius: 12px; font: 13px/1.35 "Segoe UI", system-ui, sans-serif;
  color: var(--text, #0f172a); background: var(--bg-end, var(--panel, #fff)); border: 1px solid var(--border, var(--line, #cbd5e1)); box-shadow: 0 12px 32px rgba(0, 0, 0, .35); }
.navMenu[hidden] { display: none; }
.navMenu .navHead { padding: 4px 10px 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--text-2, var(--muted, #64748b)); }
.navMenu a { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 8px; color: inherit; text-decoration: none; }
.navMenu a:hover, .navMenu a:focus-visible { background: var(--hover, rgba(148, 163, 184, .2)); outline: none; }
.navMenu a[aria-current="page"] { background: color-mix(in srgb, var(--accent, #22c55e) 16%, transparent); }
.navMenu .navChip { flex: none; width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; font-weight: 700; font-size: 11px; color: #fff; }
.navMenu .navText { flex: 1; min-width: 0; }
.navMenu .navName { display: block; font-weight: 600; }
.navMenu .navDesc { display: block; font-size: 11px; color: var(--text-2, var(--muted, #64748b)); }
.navMenu .navCheck { flex: none; font-weight: 700; color: var(--accent, #22c55e); }
.navMenu .navAll { margin-top: 4px; border-top: 1px solid var(--border, var(--line, #cbd5e1)); border-radius: 0 0 8px 8px; padding-top: 9px; font-size: 12px; color: var(--text-2, var(--muted, #64748b)); }
`;

/** Wraps the logo and adds the menu. Safe to call more than once. */
export function installToolNav(doc = document, loc = location) {
  const logo = doc.querySelector(".brand .logo");
  if (!logo || logo.closest(".toolNav")) return null;
  if (!doc.getElementById("toolNavStyle")) {
    const style = doc.createElement("style");
    style.id = "toolNavStyle";
    style.textContent = CSS;
    doc.head.append(style);
  }
  const current = currentToolId(loc.pathname, loc.search);
  const inExtension = loc.protocol === "chrome-extension:";

  const wrap = doc.createElement("div");
  wrap.className = "toolNav";
  logo.replaceWith(wrap);
  const caret = doc.createElement("span");
  caret.className = "navCaret";
  caret.textContent = "▾";
  caret.setAttribute("aria-hidden", "true");
  const menu = doc.createElement("div");
  menu.className = "navMenu";
  menu.id = "toolNavMenu";
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  wrap.append(logo, caret, menu);

  logo.setAttribute("role", "button");
  logo.setAttribute("tabindex", "0");
  logo.setAttribute("aria-haspopup", "menu");
  logo.setAttribute("aria-expanded", "false");
  logo.setAttribute("aria-controls", menu.id);
  logo.title = "Switch tool";

  const head = doc.createElement("div");
  head.className = "navHead";
  head.textContent = "Switch tool";
  menu.append(head);
  for (const t of NAV_TOOLS) {
    const a = doc.createElement("a");
    a.setAttribute("role", "menuitem");
    a.href = "../" + t.href;
    if (t.id === current) a.setAttribute("aria-current", "page");
    const chip = doc.createElement("span");
    chip.className = "navChip";
    chip.style.background = t.color;
    chip.textContent = t.logo;
    const text = doc.createElement("span");
    text.className = "navText";
    const name = doc.createElement("span");
    name.className = "navName";
    name.textContent = t.name;
    const desc = doc.createElement("span");
    desc.className = "navDesc";
    desc.textContent = t.desc;
    text.append(name, desc);
    a.append(chip, text);
    if (t.id === current) {
      const check = doc.createElement("span");
      check.className = "navCheck";
      check.textContent = "✓";
      a.append(check);
    }
    menu.append(a);
  }
  if (!inExtension) {
    const all = doc.createElement("a");
    all.className = "navAll";
    all.setAttribute("role", "menuitem");
    all.href = "../";
    all.textContent = "All tools";
    menu.append(all);
  }

  const items = () => [...menu.querySelectorAll("a")];
  const open = (focusFirst) => {
    menu.hidden = false;
    logo.setAttribute("aria-expanded", "true");
    if (focusFirst) (items().find((a) => a.getAttribute("aria-current")) || items()[0]).focus();
  };
  const close = (refocus) => {
    menu.hidden = true;
    logo.setAttribute("aria-expanded", "false");
    if (refocus) logo.focus();
  };
  logo.addEventListener("click", () => (menu.hidden ? open(false) : close(false)));
  logo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); open(true); }
    else if (e.key === "Escape") close(false);
  });
  menu.addEventListener("keydown", (e) => {
    const list = items();
    const i = list.indexOf(doc.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); list[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); list[list.length - 1].focus(); }
    else if (e.key === "Escape") { e.preventDefault(); close(true); }
    else if (e.key === "Tab") close(false);
  });
  doc.addEventListener("click", (e) => { if (!wrap.contains(e.target)) close(false); });
  return wrap;
}
