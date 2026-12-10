// SKU Jump: a small box (toggled by the keyboard shortcut) that takes a SKU and
// opens <current origin>/product/<sku>. Top frame only; the UI lives in a shadow
// root so the site's CSS can't touch it.
(() => {
  if (window.top !== window) return;
  const SKU_RE = /^\d{3,8}$/;
  const urlFor = (sku) => `${location.origin}/product/${sku}`;

  let host = null, input = null, hint = null;

  const CSS = `
    :host { all: initial; }
    .wrap { position: fixed; inset: 0; z-index: 2147483647; display: flex; justify-content: center; align-items: flex-start;
      padding-top: 12vh; background: rgba(2, 6, 23, .45); font: 13px/1.4 "Segoe UI", Arial, sans-serif; }
    .box { width: 360px; max-width: calc(100vw - 24px); padding: 14px; border-radius: 12px; color: #e2e8f0;
      background: linear-gradient(135deg, #0b1220, #1b2a3f); border: 1px solid rgba(148, 163, 184, .25);
      box-shadow: 0 16px 40px rgba(0, 0, 0, .5); }
    .title { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 14px; margin-bottom: 10px; }
    .logo { width: 24px; height: 24px; border-radius: 7px; display: grid; place-items: center; font-size: 10px; font-weight: 700;
      color: #04130a; background: linear-gradient(135deg, #22c55e, #38bdf8); }
    .row { display: flex; gap: 6px; }
    input { flex: 1; min-width: 0; padding: 8px 10px; font: inherit; font-size: 15px; color: #e2e8f0; border-radius: 8px;
      background: rgba(15, 23, 42, .72); border: 1px solid rgba(148, 163, 184, .25); }
    input:focus { outline: none; border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, .35); }
    input.bad { border-color: #ef4444; box-shadow: 0 0 0 3px rgba(239, 68, 68, .3); }
    button { padding: 8px 14px; font: inherit; font-weight: 600; cursor: pointer; color: #04130a; border: 0; border-radius: 8px;
      background: linear-gradient(135deg, #22c55e, #16a34a); }
    button:hover { filter: brightness(1.1); }
    .hint { margin-top: 8px; font-size: 11px; color: #94a3b8; }
    .hint.err { color: #ef4444; }
    .hint b { color: #e2e8f0; font-weight: 600; }
  `;

  function close() {
    if (host) { host.remove(); host = input = hint = null; }
  }

  function go(sku, newTab) {
    const url = urlFor(sku);
    close();
    if (newTab) window.open(url, "_blank");
    else location.assign(url);
  }

  function open(prefill) {
    if (host) { input.focus(); input.select(); return; }
    host = document.createElement("div");
    host.id = "ctt-sku-jump";
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = `
      <style>${CSS}</style>
      <div class="wrap">
        <form class="box">
          <div class="title"><span class="logo">CT</span>Go to SKU</div>
          <div class="row">
            <input inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="SKU, e.g. 260" maxlength="8">
            <button type="submit">Go</button>
          </div>
          <div class="hint"></div>
        </form>
      </div>`;
    const wrap = root.querySelector(".wrap");
    const form = root.querySelector("form");
    input = root.querySelector("input");
    hint = root.querySelector(".hint");
    const showHint = (html, err) => { hint.className = "hint" + (err ? " err" : ""); hint.innerHTML = html; };
    const base = location.origin.replace(/^https?:\/\//, "");
    showHint(`Opens <b>${base}/product/…</b> &nbsp;·&nbsp; <b>Enter</b> same tab &nbsp;·&nbsp; <b>Ctrl+Enter</b> new tab &nbsp;·&nbsp; <b>Esc</b> close`);

    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "");
      input.classList.remove("bad");
    });
    input.addEventListener("keydown", (e) => {
      e.stopPropagation(); // keep site hotkeys out of the box
      if (e.key === "Escape") close();
    });
    for (const t of ["keyup", "keypress"]) input.addEventListener(t, (e) => e.stopPropagation());
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const sku = input.value.trim();
      if (!SKU_RE.test(sku)) {
        input.classList.add("bad");
        showHint("Enter a SKU of 3 to 8 digits.", true);
        return;
      }
      go(sku, lastNewTab);
    });
    let lastNewTab = false;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") lastNewTab = e.ctrlKey || e.metaKey; });
    wrap.addEventListener("mousedown", (e) => { if (e.target === wrap) close(); });

    document.documentElement.appendChild(host);
    const sel = String(prefill || "").trim();
    if (SKU_RE.test(sel)) input.value = sel;
    input.focus();
    input.select();
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg) return;
    if (msg.type === "ctt-sku-toggle") {
      if (host) close();
      else open((window.getSelection() || "").toString());
    } else if (msg.type === "ctt-sku-invalid") {
      open("");
      if (hint) { hint.className = "hint err"; hint.textContent = `"${String(msg.text).slice(0, 30)}" isn't a SKU (3 to 8 digits).`; }
    }
  });
})();
