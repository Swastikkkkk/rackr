document.getElementById("keys").onclick = () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" }).catch(() => chrome.tabs.create({ url: "edge://extensions/shortcuts" }));
RackrPhone.setupAlerts(document.getElementById("phone"));
for (const q of ["delhi to goa next month", "india to anywhere abroad, visa free", "delhi to bangkok in march, then bali, then back to delhi"]) {
  const b = document.createElement("button"); b.textContent = q;
  b.onclick = () => chrome.runtime.sendMessage({ type: "flight:handoff", prompt: q });
  document.getElementById("ex").appendChild(b);
}
