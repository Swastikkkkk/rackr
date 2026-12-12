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
  // where alerts go: email and WhatsApp (through Rackr's alert server) plus the phone app
  async function setupAlerts(box) {
    const { contact = {}, ntfyTopic } = await chrome.storage.local.get(["contact", "ntfyTopic"]);
    const sum = document.getElementById("alSum");
    const on = [contact.email && "email", contact.whatsapp && contact.wa_key && "WhatsApp", ntfyTopic && "phone app"].filter(Boolean);
    if (sum) sum.textContent = on.length ? `on · ${on.join(", ")}` : "off · set up email, WhatsApp or phone";
    box.innerHTML = "";
    const st = await chrome.runtime.sendMessage({ type: "notify:status" }).catch(() => null);
    const form = document.createElement("div"); form.className = "al-form";
    form.innerHTML = '<label>Email<input type="email" name="email" placeholder="you@example.com" autocomplete="email"></label>' +
      '<label>WhatsApp number<input type="tel" name="whatsapp" placeholder="+91 98765 43210" autocomplete="tel"></label>' +
      '<label class="wak">WhatsApp key<input name="wa_key" placeholder="from CallMeBot, e.g. 123456"></label>' +
      '<p class="ph-note wah"></p><div class="ph-row"><button type="button" class="primary sv">Save</button><button type="button" class="ghost ts">Send a test</button></div><p class="ph-note msg"></p>';
    const g = (n) => form.querySelector(`[name=${n}]`);
    g("email").value = contact.email || ""; g("whatsapp").value = contact.whatsapp || ""; g("wa_key").value = contact.wa_key || "";
    form.querySelector(".wah").innerHTML = 'WhatsApp setup, once: from your WhatsApp, send <b>I allow callmebot to send me messages</b> to the CallMeBot number listed <a target="_blank" href="https://www.callmebot.com/blog/free-api-whatsapp-messages/">here</a>, then paste the key it replies with. Free.';
    const msg = form.querySelector(".msg");
    if (st && st.ok && !st.email) msg.textContent = "Email delivery is being connected: your address is saved and alerts start as soon as it's live. WhatsApp and the phone app work now.";
    form.querySelector(".sv").onclick = async () => {
      const c = { email: g("email").value.trim(), whatsapp: g("whatsapp").value.replace(/[\s()-]/g, ""), wa_key: g("wa_key").value.trim() };
      if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) { msg.textContent = "That email doesn't look right."; return; }
      if (c.whatsapp && !/^\+?\d{8,15}$/.test(c.whatsapp)) { msg.textContent = "Add the WhatsApp number with country code, like +919876543210."; return; }
      if (c.whatsapp && !c.wa_key) { msg.textContent = "Add the CallMeBot key too, or WhatsApp alerts can't be sent."; }
      await chrome.storage.local.set({ contact: c });
      const sm = document.getElementById("alSum"); if (sm) { const o = [c.email && "email", c.whatsapp && c.wa_key && "WhatsApp"].filter(Boolean); sm.textContent = o.length ? `on · ${o.join(", ")}` : "off · set up email, WhatsApp or phone"; }
      msg.textContent = (c.email || c.whatsapp) ? "Saved. New price alerts and trip reminders will also go here." : "Cleared.";
    };
    form.querySelector(".ts").onclick = async (e) => {
      await form.querySelector(".sv").onclick();
      e.target.disabled = true; e.target.textContent = "Sending…";
      const r = await chrome.runtime.sendMessage({ type: "contact:test" }).catch(() => null);
      const sent = r && r.sent ? Object.entries(r.sent).filter(([, v]) => v === "sent").map(([k]) => k) : [];
      e.target.disabled = false; e.target.textContent = "Send a test";
      msg.textContent = r && r.ok ? (sent.length ? `Sent by ${sent.join(" and ")}. Check it arrived.` : r.sent && r.sent.email === "not configured" ? "Email delivery isn't connected yet. WhatsApp needs the CallMeBot key." : "Nothing could be sent. Check the details.") : (r && r.error) || "Couldn't reach the alert server.";
    };
    const app = document.createElement("div"); app.className = "al-app";
    const h = document.createElement("p"); h.className = "lh2"; h.textContent = "Phone app (ntfy)";
    const pb = document.createElement("div");
    app.append(h, pb);
    box.append(form, app);
    setupPhone(pb);
  }
  self.RackrPhone = { setupPhone, setupAlerts };
})();
