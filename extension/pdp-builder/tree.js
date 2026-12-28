// Operations on a build's component tree. A node is:
//   { id, type, fields: {}, params: {}, slots: { [placeholderKey]: node[] }, wrapper: { className, background } }
// The root is always a "Page content" node (a plain list); a Width Control Container is an ordinary component inside it.
// All functions here mutate the tree they are given
// (the app keeps one tree and re-renders); none touch the DOM.

import { COMPONENTS, ROOT_TYPE, SLOT_KEYS, defaultsFor, slotDef } from "./components.js";

let counter = 0;
export function newId() {
  counter += 1;
  return "n" + Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 5);
}

export function createNode(type, overrides = {}) {
  if (!COMPONENTS[type]) throw new Error("Unknown component type: " + type);
  const d = defaultsFor(type);
  const slots = {};
  for (const s of COMPONENTS[type].slots) slots[s.key] = [];
  return {
    id: newId(),
    type,
    fields: { ...d.fields, ...(overrides.fields || {}) },
    params: { ...d.params, ...(overrides.params || {}) },
    slots,
    wrapper: { className: "", background: "", ...(overrides.wrapper || {}) },
  };
}

export const createRoot = () => createNode(ROOT_TYPE);

/** Visits every node, parents first. fn(node, parent, slotKey, index) */
export function walk(node, fn, parent = null, slotKey = null, index = 0) {
  fn(node, parent, slotKey, index);
  for (const [key, children] of Object.entries(node.slots)) children.forEach((c, i) => walk(c, fn, node, key, i));
}

export function find(root, id) {
  let hit = null;
  walk(root, (node, parent, slotKey, index) => { if (node.id === id) hit = { node, parent, slotKey, index }; });
  return hit;
}

export function count(root) {
  let n = 0;
  walk(root, () => { n += 1; });
  return n;
}

/** Whether `type` may go in `parent`'s slot `slotKey`. */
export function canAdd(parentType, slotKey, type) {
  const s = slotDef(parentType, slotKey);
  return !!s && s.allow.includes(type);
}

export function addChild(root, parentId, slotKey, type, index) {
  const hit = find(root, parentId);
  if (!hit) throw new Error("Parent not found");
  if (!canAdd(hit.node.type, slotKey, type)) throw new Error(`${COMPONENTS[type]?.label || type} can't go in ${slotKey}`);
  const node = createNode(type);
  const list = hit.node.slots[slotKey];
  list.splice(index === undefined ? list.length : index, 0, node);
  return node;
}

export function removeNode(root, id) {
  const hit = find(root, id);
  if (!hit || !hit.parent) return false; // the root stays
  hit.parent.slots[hit.slotKey].splice(hit.index, 1);
  return true;
}

/** Moves a node up (-1) or down (+1) among its siblings. */
export function moveNode(root, id, delta) {
  const hit = find(root, id);
  if (!hit || !hit.parent) return false;
  const list = hit.parent.slots[hit.slotKey];
  const to = hit.index + delta;
  if (to < 0 || to >= list.length) return false;
  [list[hit.index], list[to]] = [list[to], list[hit.index]];
  return true;
}

/** A deep copy with fresh ids. */
export function cloneNode(node) {
  const copy = JSON.parse(JSON.stringify(node));
  walk(copy, (n) => { n.id = newId(); });
  return copy;
}

export function duplicateNode(root, id) {
  const hit = find(root, id);
  if (!hit || !hit.parent) return null;
  const copy = cloneNode(hit.node);
  hit.parent.slots[hit.slotKey].splice(hit.index + 1, 0, copy);
  return copy;
}

/** Takes a Width Control Container out of the tree and puts its contents in its place. Returns the first moved child (or null). */
export function unwrapNode(root, id) {
  const hit = find(root, id);
  if (!hit || !hit.parent || hit.node.type !== "widthControl") return null;
  const kids = hit.node.slots[SLOT_KEYS.widthControl] || [];
  // The container's wrapper (classes/background) is preview-only decoration; contents keep their own.
  hit.parent.slots[hit.slotKey].splice(hit.index, 1, ...kids);
  return kids[0] || null;
}

/** Puts every component in the root's list inside one new Width Control Container. Returns the container. */
export function wrapContent(root) {
  const list = root.slots[SLOT_KEYS.page];
  const box = createNode("widthControl");
  box.slots[SLOT_KEYS.widthControl] = list.splice(0, list.length);
  list.push(box);
  return box;
}

/** A container with nothing set beyond the defaults adds nothing the page doesn't already do. */
const isPlainContainer = (n) => {
  const p = n.params || {}, w = n.wrapper || {};
  return p.containOnDesktop !== false && !p.containOnMobile && !p.widthClassOverride && !w.className && !w.background;
};

/** Fills in anything missing on a tree loaded from storage or a file, and drops unknown components.
 *  Builds from before the container became optional have a Width Control Container as the root: a plain one is unwrapped
 *  (its contents move up to the page), one with options set is kept as the only component on the page. */
export function normalize(tree) {
  if (tree && tree.type === "widthControl") {
    const page = createRoot();
    const kids = (tree.slots || {})[SLOT_KEYS.widthControl] || [];
    page.slots[SLOT_KEYS.page] = isPlainContainer(tree) ? kids : [tree];
    page.id = tree.id || page.id;
    tree = page;
  }
  if (!tree || tree.type !== ROOT_TYPE) return createRoot();
  const fix = (n) => {
    const base = createNode(n.type);
    const out = { ...base, id: n.id || base.id, fields: { ...base.fields, ...(n.fields || {}) }, params: { ...base.params, ...(n.params || {}) }, wrapper: { ...base.wrapper, ...(n.wrapper || {}) } };
    for (const s of COMPONENTS[n.type].slots) {
      out.slots[s.key] = ((n.slots || {})[s.key] || []).filter((c) => c && COMPONENTS[c.type] && s.allow.includes(c.type)).map(fix);
    }
    return out;
  };
  return fix(tree);
}
