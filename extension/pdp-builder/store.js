// Saved builds live in this browser's localStorage (per web address), like the other builders.
// Every access is wrapped so a blocked store never breaks the page.
import { DEFAULT_DEVICES, DEFAULT_STYLESHEETS, DEFAULT_BASE_HREF } from "../shared/builders/defaults.js";

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const del = (k) => { try { localStorage.removeItem(k); } catch {} };
const json = (k, fallback) => { try { return JSON.parse(get(k)) ?? fallback; } catch { return fallback; } };

export const newProjectId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export const listProjects = () => json("pdp.projects", []);
export const saveProjectList = (list) => set("pdp.projects", JSON.stringify(list));

export const loadProject = (id) => json("pdp.project." + id, null);
export const saveProject = (id, data) => set("pdp.project." + id, JSON.stringify(data));
export const deleteProject = (id) => del("pdp.project." + id);

export const lastProject = () => get("pdp.last");
export const setLastProject = (id) => set("pdp.last", id);

export const DEFAULT_SETTINGS = {
  devices: DEFAULT_DEVICES,
  shown: [415, 768, 1210],
  stylesheets: DEFAULT_STYLESHEETS,
  baseHref: DEFAULT_BASE_HREF,
};

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...json("pdp.settings", {}) });
export const saveSettings = (s) => set("pdp.settings", JSON.stringify(s));
