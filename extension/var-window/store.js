// Storage for the Variable Window Builder: projects live in IndexedDB (images can be large),
// small view settings in localStorage. Everything is wrapped so a blocked store never breaks the page.

const DB = "ctt-var-window";
const STORE = "kv";
let dbp = null;

function db() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbp;
}

export async function kvGet(key) {
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const r = d.transaction(STORE).objectStore(STORE).get(key);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  } catch { return undefined; }
}

export async function kvSet(key, value) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

export const DEFAULT_SETTINGS = {
  devices: [
    { name: "XXS", width: 320 },
    { name: "XS", width: 415 },
    { name: "SM", width: 576 },
    { name: "MD", width: 768 },
    { name: "LG", width: 992 },
    { name: "XL", width: 1210 },
    { name: "2XL", width: 1440 },
  ],
  hidden: [],          // device names switched off
  expansion: "off",    // off | 30 | 50 | 100
  outlines: false,
  stylesheets: [
    "https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap",
    "https://fonts.googleapis.com/css?family=Material+Icons&display=swap",
    "https://use.typekit.net/wjp1ony.css",
    "https://use.typekit.net/evb6qcz.css",
    "https://use.typekit.net/kwr5xtp.css",
    "https://use.typekit.net/rft8kwo.css",
    "https://www.melaleuca.com/assets/productstore/css/app.css",
  ],
  baseHref: "https://www.melaleuca.com/",
};

export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("vw.settings") || "{}") }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
export function saveSettings(s) {
  try { localStorage.setItem("vw.settings", JSON.stringify(s)); } catch {}
}
