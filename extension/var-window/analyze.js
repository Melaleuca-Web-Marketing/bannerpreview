// Text-fit check for a rendered row of variable windows (used by the builder page and by the agent engine).
// doc: the preview document; dev: { width } of the viewport it was rendered at.
export function analyzeRow(doc, dev) {
  const issues = [];
  const info = [];
  [...doc.querySelectorAll(".m-varWindow")].forEach((a, i) => {
    const r = a.getBoundingClientRect();
    info.push(`${Math.round(r.width)}×${Math.round(r.height)}`);
    const content = a.querySelector(".m-varWindow__content");
    if (!content) return;
    // Measure the real text (the content block itself is as wide as the window).
    let right = -Infinity, bottom = -Infinity, top = Infinity;
    const walker = doc.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const rg = doc.createRange();
      rg.selectNodeContents(n);
      for (const rc of rg.getClientRects()) {
        right = Math.max(right, rc.right);
        bottom = Math.max(bottom, rc.bottom);
        top = Math.min(top, rc.top);
      }
    }
    if (bottom === -Infinity) return; // no text
    if (bottom > r.bottom - 1 || content.scrollHeight - content.clientHeight > 1) issues.push(`Window ${i + 1}: text runs past the bottom of the window`);
    if (right > r.right + 1) issues.push(`Window ${i + 1}: text runs past the right edge`);
    if (top < r.top - 1) issues.push(`Window ${i + 1}: text starts above the window`);
  });
  if (doc.documentElement.scrollWidth > dev.width + 1) issues.push(`The row is wider than the viewport (${doc.documentElement.scrollWidth}px)`);
  return { issues, info };
}
