// phone alerts via ntfy (free app, no account): Rackr makes a private random topic and sends price drops and trip reminders to it
(function () {
  const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
  async function setupPhone(box) {
    const { ntfyTopic } = await chrome.storage.local.get("ntfyTopic");
    box.innerHTML = "";
    const p = document.createElement("p"); p.className = "ph-txt";
    const row = document.createElement("div"); row.className = "ph-row";
    const btn = (label, cls, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.className = cls; b.onclick = fn; row.appendChild(b); return b; };
    if (!ntfyTopic) {
      p.textContent = "Get price drops and visa reminders on your phone too, not just this browser. Rackr checks while your browser is open. Free, no account: uses the ntfy app.";
      btn("Turn on phone alerts", "primary", async () => { await chrome.storage.local.set({ ntfyTopic: "rackr-" + rnd() }); setupPhone(box); });
    } else {
      const url = `https://ntfy.sh/${ntfyTopic}`;
      p.innerHTML = 'On your phone: install <b>ntfy</b> (<a target="_blank" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy">Android</a> · <a target="_blank" href="https://apps.apple.com/app/ntfy/id1625396347">iPhone</a>), tap +, and subscribe to <code></code>. Or open <a class="tl" target="_blank"></a> on the phone.';
      p.querySelector("code").textContent = ntfyTopic;
      const tl = p.querySelector(".tl"); tl.href = url; tl.textContent = url.replace("https://", "");
      const t = btn("Send a test", "primary", async () => { t.disabled = true; t.textContent = "Sending…"; const r = await chrome.runtime.sendMessage({ type: "push:test" }).catch(() => null); t.textContent = r && r.ok ? "Sent, check your phone" : "Couldn't send"; t.disabled = false; });
      btn("Copy topic", "ghost", async (e) => { try { await navigator.clipboard.writeText(ntfyTopic); e.target.textContent = "Copied"; } catch {} });
      btn("Turn off", "ghost", async () => { await chrome.storage.local.remove("ntfyTopic"); try { await chrome.storage.sync.remove("ntfyTopic"); } catch {} setupPhone(box); });
      const n = document.createElement("p"); n.className = "ph-note"; n.textContent = "Anyone who knows the topic name can read these alerts, so keep it to yourself. Alerts contain routes and prices only.";
      box.append(p, row, n); return;
    }
    box.append(p, row);
  }
  self.RackrPhone = { setupPhone };
})();
