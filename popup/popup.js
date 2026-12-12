// Rackr popup: pick your rules, send them to the page.
(async () => {
  const E = globalThis.RackrEngine;
  const $ = (id) => document.getElementById(id);
  const form = $("f");
  let tab, stats = null;

  const defaults = { minDisc: 0, maxDisc: 100, minPrice: "", maxPrice: "", sort: "disc", include: "", exclude: "", onlyDiscounted: true, hideOthers: true };
  const saved = await chrome.storage.sync.get(["last", "presets"]);
  let presets = Array.isArray(saved.presets) ? saved.presets : E.PRESETS;
  setForm({ ...defaults, ...(saved.last || {}) });
  renderPresets();
  gsap.from("main > *", { y: 8, opacity: 0, stagger: 0.04, duration: 0.35, ease: "power2.out" });

  function getForm() {
    const d = Object.fromEntries(new FormData(form));
    let lo = +d.minDisc, hi = +d.maxDisc;
    if (lo > hi) [lo, hi] = [hi, lo];
    return {
      minDisc: lo, maxDisc: hi, minPrice: d.minPrice ? +d.minPrice : "", maxPrice: d.maxPrice ? +d.maxPrice : "",
      sort: d.sort, include: d.include || "", exclude: d.exclude || "",
      onlyDiscounted: !!d.onlyDiscounted, hideOthers: !!d.hideOthers, minRating: +d.minRating || 0,
    };
  }
  function setForm(f) {
    for (const [k, v] of Object.entries({ ...defaults, ...f })) {
      const el = form.elements[k];
      if (!el) continue;
      if (el instanceof RadioNodeList) { for (const r of el) r.checked = String(+r.value) === String(+v || 0); continue; }
      if (el.type === "checkbox") el.checked = !!v; else el.value = v ?? "";
    }
    paintRange();
  }

  function paintRange() {
    let lo = +form.elements.minDisc.value, hi = +form.elements.maxDisc.value;
    if (lo > hi) [lo, hi] = [hi, lo];
    $("dOut").textContent = `${lo}% to ${hi}%`;
    $("fill").style.left = `${lo}%`;
    $("fill").style.right = `${100 - hi}%`;
    document.querySelectorAll("#spark i").forEach((b, i) => b.classList.toggle("in", i * 10 + 9 >= lo && i * 10 <= hi));
  }
  form.elements.minDisc.oninput = form.elements.maxDisc.oninput = paintRange;

  function renderPresets() {
    const box = $("presets");
    box.innerHTML = "";
    presets.forEach((p, i) => {
      const c = document.createElement("span");
      c.className = "chip";
      const b = document.createElement("button");
      b.textContent = p.name;
      b.onclick = () => { setForm(p); apply(); };
      const x = document.createElement("button");
      x.className = "x"; x.textContent = "×"; x.setAttribute("aria-label", `Delete ${p.name}`);
      x.onclick = () => { presets.splice(i, 1); chrome.storage.sync.set({ presets }); renderPresets(); };
      c.append(b, x);
      box.appendChild(c);
    });
  }

  $("save").onclick = () => { $("saveRow").hidden = false; $("presetName").focus(); gsap.from("#saveRow", { y: -6, opacity: 0, duration: 0.25 }); };
  $("saveOk").onclick = () => {
    const name = $("presetName").value.trim();
    if (!name) return $("presetName").focus();
    presets = [...presets.filter((p) => p.name !== name), { name, ...getForm() }];
    chrome.storage.sync.set({ presets });
    $("presetName").value = ""; $("saveRow").hidden = true;
    renderPresets();
  };
  $("presetName").onkeydown = (e) => { if (e.key === "Enter") $("saveOk").click(); };

  function err(msg) { $("err").textContent = msg; $("err").hidden = !msg; }

  function showStats(s) {
    stats = s;
    $("stats").hidden = false;
    $("sCount").textContent = s.count.toLocaleString();
    $("sSale").textContent = s.discounted.toLocaleString();
    $("sMax").textContent = `${s.maxDiscount}%`;
    const max = Math.max(1, ...s.buckets);
    $("spark").innerHTML = s.buckets.map((n, i) => `<i title="${i * 10}-${i * 10 + 9}%: ${n}" style="height:${Math.max(8, (n / max) * 100)}%"></i>`).join("");
    paintRange();
    $("deep").textContent = s.deep ? "Rescan" : s.canDeep ? "Scan every page of this sale" : "Load more products (auto-scroll)";
    $("site").textContent = `${s.site} · ${s.deep ? "full catalog" : "this page"}`;
    const rated = (s.rated || 0) >= Math.max(3, s.count * 0.3);
    $("sRateBox").hidden = !rated; $("rateSet").hidden = !rated;
    if (rated) $("sRate").textContent = `${s.avgRating}★`;
    form.querySelectorAll("option.rated").forEach((o) => (o.hidden = !rated));
    $("stats").classList.toggle("four", rated);
    // listings without sales (hotels, restaurants): rating sorts first, sale filters off
    if (!s.discounted) form.elements.onlyDiscounted.checked = false;
    document.body.classList.toggle("nosale", !s.discounted && s.count > 0);
    $("sCount").nextElementSibling.textContent = { stays: "stays", food: "places" }[document.body.dataset.kind] || "results";
    $("sLow").textContent = s.minPrice ? `${s.currency || ""}${Math.round(s.minPrice).toLocaleString()}` : "–";
    if (rated && !s.discounted) form.elements.sort.value = "best";
    $("fSummary").textContent = rated && !s.discounted ? "no sale prices here, sorting by value" : `${s.discounted} on sale`;
  }

  async function send(msg) {
    return chrome.tabs.sendMessage(tab.id, msg);
  }

  async function apply() {
    const f = getForm();
    chrome.storage.sync.set({ last: f });
    try {
      const r = await send({ type: "apply", filter: f });
      $("note").textContent = `${r.matches} match${r.matches === 1 ? "" : "es"} shown on the page`;
    } catch { err("Couldn't reach this page. Reload it and try again."); }
  }
  form.onsubmit = (e) => { e.preventDefault(); apply(); };
  // filters update the page as you change them, no extra click needed
  let liveT = 0;
  const liveApply = (e) => { if (e.target && /^(kw|q)$/.test(e.target.name || "")) return; clearTimeout(liveT); liveT = setTimeout(apply, e.type === "input" ? 450 : 120); };
  form.addEventListener("change", liveApply);
  form.elements.minDisc.addEventListener("input", liveApply); form.elements.maxDisc.addEventListener("input", liveApply);

  $("deep").onclick = async () => {
    const f = getForm();
    chrome.storage.sync.set({ last: f });
    await send({ type: "deep", filter: f });
    $("note").textContent = "Scanning… results open on the page. You can close this.";
  };
  $("reset").onclick = async () => { await send({ type: "reset" }).catch(() => {}); $("note").textContent = "Page reset"; };

  function setupAsk(s) {
    const host = (s.site || "").toLowerCase();
    if (/(^|\.)skyscanner\./.test(host)) s.flights = true;
    const kind = s.flights ? "flights" : /booking|airbnb|agoda|oyo|expedia|hotels|trivago|makemytrip|goibibo|cleartrip/.test(host) ? "stays" : /zomato|swiggy|ubereats|doordash|deliveroo|zepto|blinkit|instamart|bigbasket/.test(host) ? "food" : "shop";
    const EX = {
      flights: ["india to china, cheapest", "delhi to goa weekend trip", "mumbai to europe in may, 2 adults"],
      stays: ["4.5+ under 5000 a night", "best value stays", "most reviewed, under 8000"],
      food: ["4+ stars under 300", "best value near me", "most reviewed, no pizza"],
      shop: !s.count ? ["linen shirts under 1500, 60% off", "white sneakers, best rated", "jackets 70% off"] : aiOk ? ["60%+ off, best rated", "linen shirts under 1500", "best value under 2000"] : ["Between 60 and 90% off", "Under 1500 with max discount", "4 stars and up, best value"],
    };
    const ex = EX[kind];
    document.body.dataset.kind = kind;
    if (s.flights) {
      document.body.classList.add("fly");
      $("q").placeholder = "Where to? e.g. india to china";
      renderLists();
      $("site").textContent = `${s.site} · every date, 12 months`;
    }
    $("examples").innerHTML = "";
    const SUB = { "india to china, cheapest": "every Indian airport, every Chinese city", "delhi to goa weekend trip": "leave Fri or Sat, back in 2 nights", "mumbai to europe in may, 2 adults": "cheapest countries, then cities" };
    for (const t of ex) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t;
      if (s.flights && SUB[t]) { b.className = "rich"; b.innerHTML = "<b></b><span></span>"; b.firstChild.textContent = t; b.lastChild.textContent = SUB[t]; }
      b.onclick = () => { $("q").value = t; $("ask").requestSubmit(); };
      $("examples").appendChild(b);
    }
  }
  // the agent may need to move between pages: ask once for access to sites (user gesture)
  async function allowSites() {
    try { if (!(await chrome.permissions.contains({ origins: ["<all_urls>"] }))) await chrome.permissions.request({ origins: ["<all_urls>"] }); } catch {}
  }
  $("ask").onsubmit = async (e) => {
    e.preventDefault();
    const prompt = $("q").value.trim();
    if (!prompt) return $("q").focus();
    if (aiOk) await allowSites();
    remember(prompt);
    try { await send({ type: "ask", prompt }); window.close(); } catch { err("Couldn't reach this page. Reload it and try again."); }
  };
  // voice runs on the page itself so the site's normal mic prompt can appear
  $("mic").onclick = async () => {
    if (aiOk) await allowSites();
    try { await send({ type: "listen" }); window.close(); } catch { err("Couldn't reach this page. Reload it and try again."); }
  };

  chrome.runtime.onMessage.addListener((m) => { if (m.type === "rackr:stats") showStats({ ...stats, ...m.stats }); });

  // AI settings
  let aiOk = false;
  async function aiStatus() {
    const s = await chrome.runtime.sendMessage({ type: "ai:status" }).catch(() => null);
    aiOk = !!(s && s.ok);
    $("aiState").textContent = aiOk ? (s.proxy ? "· free Rackr AI" : `· your key, ${String(s.model).split("/").pop()}`) : "· not set";
    if (aiOk) $("q").placeholder = "Tell this site what you want";
  }
  const stored = (await chrome.storage.local.get("ai")).ai || {};
  $("aiBase").value = stored.baseUrl || "";
  $("aiModel").value = stored.model || "";
  $("aiSave").onclick = async () => {
    const ai = { ...stored, baseUrl: $("aiBase").value.trim(), model: $("aiModel").value.trim() };
    if ($("aiKey").value.trim()) ai.apiKey = $("aiKey").value.trim();
    for (const k of Object.keys(ai)) if (!ai[k]) delete ai[k];
    await chrome.storage.local.set({ ai });
    $("aiKey").value = "";
    await aiStatus();
    $("aiBox").open = false;
  };
  await aiStatus();

  // inject into the current tab
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  // tell the user when a newer Rackr is out (unpacked installs don't update themselves)
  fetch("https://swastikkkkk.github.io/rackr/version.json", { cache: "no-store" }).then((r) => r.json()).then((v) => {
    const cur = chrome.runtime.getManifest().version.split(".").map(Number), nv = String(v.version).split(".").map(Number);
    const newer = nv.some((n, i) => n > (cur[i] || 0) && nv.slice(0, i).every((m, j) => m === (cur[j] || 0)));
    if (!newer) return;
    const b = document.createElement("a");
    b.href = v.download; b.target = "_blank"; b.className = "upd";
    b.textContent = `Rackr ${v.version} is out. Get the update`;
    document.body.prepend(b);
  }).catch(() => {});
  // flights work from any tab: Rackr opens Skyscanner and runs the question there
  const handoff = async (prompt) => { await chrome.runtime.sendMessage({ type: "flight:handoff", prompt }); window.close(); };
  const offPage = () => {
    setupAsk({ flights: true, site: "Any tab" });
    $("site").textContent = "Ask for a flight: Rackr opens Skyscanner and searches there";
    form.querySelectorAll("button,input,select").forEach((el) => (el.disabled = true));
    $("ask").onsubmit = async (e) => {
      e.preventDefault();
      const prompt = $("q").value.trim();
      if (!prompt) return $("q").focus();
      if (globalThis.RackrAsk && RackrAsk.looksLikeFlight(prompt)) { await remember(prompt); return handoff(prompt); }
      err("Open a shopping site for deals and filters. For flights, ask something like \"delhi to goa in jan\".");
    };
  };
  if (!tab || !/^https?:/.test(tab.url || "")) return offPage();
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["lib/gsap.min.js", "lib/world-airports.js", "src/engine.js", "src/ask.js", "src/scan.js"] });
    const s = await send({ type: "scan" });
    if (s?.error) throw new Error(s.error);
    setupAsk(s);
    if (s.flights) return;
    showStats(s);
    if (!s.count) {
      // home pages and banners have no product list: hide the filters and offer a search instead
      document.body.classList.add("empty");
      $("emptyBox").hidden = false;
      $("q").placeholder = "What are you looking for?";
      $("q").focus();
    }
  } catch (e) {
    $("site").textContent = new URL(tab.url).hostname;
    const blocked = /cannot be scripted|cannot access|chrome:|extensions gallery|webstore/i.test(String(e?.message));
    if (blocked) return offPage();
    err("Couldn't read this page. Reload it and open Rackr again.");
  }

  // recent flight searches and price watches, right in the popup
  async function remember(prompt) {
    try { const { recent = [] } = await chrome.storage.local.get("recent"); await chrome.storage.local.set({ recent: [prompt, ...recent.filter((x) => x.toLowerCase() !== prompt.toLowerCase())].slice(0, 4) }); } catch {}
  }
  async function renderLists() {
    let recent = [], watches = [];
    try { ({ recent = [], watches = [] } = await chrome.storage.local.get(["recent", "watches"])); } catch {}
    $("recentBox").hidden = !recent.length; $("recent").innerHTML = "";
    for (const r of recent) {
      const b = document.createElement("button"); b.type = "button"; b.className = "row"; b.textContent = r;
      b.onclick = () => { $("q").value = r; $("ask").requestSubmit(); };
      $("recent").appendChild(b);
    }
    $("watchBox").hidden = !watches.length; $("watches").innerHTML = "";
    for (const w of watches) {
      const row = document.createElement("div"); row.className = "row watch";
      const a = document.createElement("a"); a.href = w.link; a.target = "_blank";
      const mon = new Date(w.month + "-01T00:00:00").toLocaleDateString(undefined, { month: "short", year: "numeric" });
      a.innerHTML = "<b></b><span></span>"; a.firstChild.textContent = `${w.fromName} → ${w.toName}`;
      a.lastChild.textContent = `${mon}${w.rt ? " · return" : ""} · from ${Number(w.last || w.price).toLocaleString(undefined, { style: "currency", currency: w.currency || "INR", maximumFractionDigits: 0 })}`;
      const x = document.createElement("button"); x.type = "button"; x.className = "x"; x.textContent = "×"; x.title = "Stop watching";
      x.onclick = async () => { const { watches: ws = [] } = await chrome.storage.local.get("watches"); await chrome.storage.local.set({ watches: ws.filter((v) => v.id !== w.id) }); renderLists(); };
      row.append(a, x); $("watches").appendChild(row);
    }
  }
})();
