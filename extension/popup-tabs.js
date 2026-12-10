// Popup tabs (Tools / New Stamp): switching between them and reopening on the last one used.
const $ = (id) => document.getElementById(id);

function showTab(name) {
  if (!$("tab-" + name)) name = "tools";
  for (const b of document.querySelectorAll(".tabs button")) b.classList.toggle("on", b.dataset.tab === name);
  for (const pane of document.querySelectorAll(".tabPane")) pane.hidden = pane.id !== "tab-" + name;
  chrome.storage.local.set({ popupTab: name });
}
for (const b of document.querySelectorAll(".tabs button")) b.addEventListener("click", () => showTab(b.dataset.tab));

// Open on the last tab used.
chrome.storage.local.get({ popupTab: "tools" }).then(({ popupTab }) => showTab(popupTab));
