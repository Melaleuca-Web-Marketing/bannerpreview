// DOM access for the builders: parsing HTML fragments with the page's own `document`.
// Everything in shared/builders goes through these helpers.

/** A <template> holding the parsed HTML; use `.content` for the fragment and `.innerHTML` to serialize. */
export function template(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  return t;
}

/** Text nodes under a node, in order. */
export function textNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out = [];
  while (walker.nextNode()) out.push(walker.currentNode);
  return out;
}

/** Concatenated text of a fragment or element. */
export const textContent = (root) => textNodes(root).map((n) => n.data).join("");
