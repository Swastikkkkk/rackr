// apply the saved theme before first paint (localStorage is instant; chrome.storage keeps the panel in sync)
try { const t = localStorage.getItem("rackr-theme"); if (t === "light") document.documentElement.dataset.theme = "light"; } catch {}
