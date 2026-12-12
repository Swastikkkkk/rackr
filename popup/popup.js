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
    $("spark").replaceChildren(...s.buckets.map((n, i) => { const b = document.createElement("i"); b.title = `${i * 10}-${i * 10 + 9}%: ${n}`; b.style.height = `${Math.max(8, (n / max) * 100)}%`; return b; }));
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
      flights: ["india to china and back, 7 nights", "delhi to goa and back, weekend", "mumbai to europe and back in may, 10 nights, 2 adults"],
      stays: ["4.5+ under 5000 a night", "best value stays", "most reviewed, under 8000"],
      food: ["4+ stars under 300", "best value near me", "most reviewed, no pizza"],
      shop: !s.count ? ["linen shirts under 1500, 60% off", "white sneakers, best rated", "jackets 70% off"] : aiOk ? ["60%+ off, best rated", "linen shirts under 1500", "best value under 2000"] : ["Between 60 and 90% off", "Under 1500 with max discount", "4 stars and up, best value"],
    };
    const ex = EX[kind];
    document.body.dataset.kind = kind;
    if (s.flights) {
      document.body.classList.add("fly");
      $("q").placeholder = "Where to? e.g. delhi to bali and back in march";
      renderLists();
      $("site").textContent = `${s.site} · every date, 12 months`;
    }
    $("examples").innerHTML = "";
    const SUB = { "india to china and back, 7 nights": "every Indian airport, every Chinese city, both ways", "delhi to goa and back, weekend": "leave Fri or Sat, back in 2 nights", "mumbai to europe and back in may, 10 nights, 2 adults": "cheapest countries, then cities, both ways" };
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
  visaHelper(tab).catch(() => {});
  chrome.storage.local.get("noErrReports").then((x) => { const c = document.getElementById("errOk"); if (!c) return; c.checked = !x.noErrReports; c.onchange = () => chrome.storage.local.set({ noErrReports: !c.checked }); }).catch(() => {});
  if (globalThis.RackrPhone) RackrPhone.setupAlerts(document.getElementById("phone")).catch(() => {});
  if (!tab || !/^https?:/.test(tab.url || "")) return offPage();
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["lib/gsap.min.js", "lib/world-airports.js", "lib/visa.js", "src/engine.js", "src/ask.js", "src/scan.js"] });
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


// ---------- visa form helper: fills trip details (dates, airports, stay, purpose) on a visa or arrival-card form ----------
async function visaHelper(tab) {
  try { const { visaRules } = await chrome.storage.local.get("visaRules"); if (visaRules && globalThis.RackrVisa) RackrVisa.setOverrides(visaRules); } catch {}
  const { visaTrip: t } = await chrome.storage.local.get("visaTrip");
  if (!t || !tab || !/^https?:/.test(tab.url || "") || Date.now() - (t.saved || 0) > 90 * 864e5) return;
  const host = new URL(tab.url).hostname;
  if (/skyscanner\./.test(host)) return;
  const official = (t.visa && t.visa.links || []).some((u) => { try { const h = new URL(u).hostname.replace(/^www\./, ""); return host === h || host.endsWith("." + h); } catch { return false; } });
  const fmt = (s) => new Date(s + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const box = document.getElementById("visaHelp");
  box.hidden = false;
  if (official) { box.classList.add("on"); document.body.classList.add("visaSite"); }
  document.getElementById("vhTitle").textContent = official ? `Official ${t.country} form` : `Your ${t.country} trip`;
  document.getElementById("vhTrip").textContent = `${t.from.city} → ${t.entry.city}, ${fmt(t.arrive)}${t.leave ? ` → ${fmt(t.leave)}` : ""}${t.days ? `, ${t.days} days` : ""}. Rackr fills dates, airports, stay and purpose. You add your name, passport and payment.`;
  const note = document.getElementById("vhNote");
  document.getElementById("vhClear").onclick = async () => { await chrome.storage.local.remove("visaTrip"); box.hidden = true; };
  document.getElementById("vhFill").onclick = async () => {
    note.hidden = false; note.textContent = "Filling…";
    try {
      const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: fillVisaForm, args: [t] });
      const filled = res.flatMap((x) => (x && x.result) || []);
      note.textContent = filled.length ? `Filled ${filled.length}: ${[...new Set(filled)].join(", ")}. Check them, then add your personal details.` : "Nothing to fill on this page yet. Open the step that asks for travel dates or arrival details, then press it again.";
    } catch (e) { note.textContent = "Couldn't reach this page. Reload it and try again."; }
  };
}

// runs inside the page: matches fields by their label text, never touches identity, passport, contact or payment fields
function fillVisaForm(t) {
  const out = [];
  const SKIP = /passport|passno|passexp|expdt|document|card|cvv|cvc|password|e-?mail|phone|mobile|\bname\b|fullname|birth|\bdob\b|gender|\bsex\b|nationality|address|postcode|otp|captcha|occupation|father|mother|spouse|signature|photo|upload|issue|expir|national id|aadhaar|\bpan\b|accommodation/i;
  const text = (el) => {
    const bits = [el.getAttribute("aria-label"), el.placeholder, el.name, el.id, el.title];
    if (el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) bits.push(l.textContent); }
    const lab = el.closest("label"); if (lab) bits.push(lab.textContent);
    const by = el.getAttribute("aria-labelledby"); if (by) by.split(/\s+/).forEach((i) => { const n = document.getElementById(i); if (n) bits.push(n.textContent); });
    // own label first; only look around the field while its container holds no other field
    if (!bits.slice(5).some(Boolean)) {
      let p = el.parentElement;
      for (let i = 0; i < 3 && p && p.querySelectorAll("input:not([type=hidden]),select,textarea").length === 1; i++, p = p.parentElement) bits.push(p.textContent.slice(0, 200));
      // label in the cell or column just before the field (common on government forms)
      for (const s of [el.previousElementSibling, el.parentElement && el.parentElement.previousElementSibling]) if (!bits.slice(5).some(Boolean) && s && !s.matches("input,select,textarea") && !s.querySelector("input,select,textarea")) bits.push(s.textContent.slice(0, 160));
    }
    return bits.filter(Boolean).join(" ").replace(/\s+/g, " ").toLowerCase();
  };
  const pad = (n) => String(n).padStart(2, "0");
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateFor = (el, iso) => {
    const [y, m, d] = iso.split("-");
    if (el.type === "date") return iso;
    const ph = `${el.placeholder || ""} ${el.getAttribute("data-format") || ""} ${el.getAttribute("data-date-format") || ""}`.toLowerCase();
    if (/yyyy[-/.]mm[-/.]dd/.test(ph)) return `${y}${ph.match(/yyyy([-/.])/)[1]}${m}${ph.match(/yyyy[-/.]mm([-/.])/)[1]}${d}`;
    if (/mm[-/.]dd[-/.]yyyy/.test(ph)) { const s = ph.match(/mm([-/.])/)[1]; return `${m}${s}${d}${s}${y}`; }
    if (/dd[ -]?mmm[ -]?yyyy|mmm/.test(ph)) return `${d}-${MON[+m - 1]}-${y}`;
    const s = (ph.match(/dd([-/.])/) || [0, "/"])[1];
    return `${d}${s}${m}${s}${y}`;
  };
  const setVal = (el, v) => {
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, v);
    ["input", "change", "blur"].forEach((e) => el.dispatchEvent(new Event(e, { bubbles: true })));
    el.style.outline = "2px solid #34c759"; el.style.outlineOffset = "1px";
  };
  // best option: exact name first ("IND - INDIA" for India), then whole-word, never a longer name that merely contains it
  const pick = (sel, words) => {
    let best = null, bestScore = 0;
    for (const x of sel.options) {
      if (!x.value) continue;
      const raw = x.textContent.trim().toLowerCase(), nm = raw.replace(/^[a-z]{2,3}\s*[-–:]\s*/, "").trim();
      for (const w0 of words) {
        if (!w0) continue;
        const w = String(w0).trim().toLowerCase();
        const sc = nm === w || raw === w ? 4 : /^[a-z]{3}$/.test(w) && w !== "air" && new RegExp(`(^|[(\\s])${w}([)\\s]|$)`).test(raw) ? 3 : new RegExp(`^${w}\\b`).test(nm) ? 3 : new RegExp(`\\b${w}\\b`).test(raw) && nm.split(/\s+/).length <= w.split(/\s+/).length + 1 ? 2 : 0;
        if (sc > bestScore) { bestScore = sc; best = x; }
      }
    }
    if (best) { setVal(sel, best.value); return true; }
    return false;
  };
  const rules = [
    ["Arrival date", /arriv(al|ing)? date|date of arrival|date of entry|entry date|intended date|expected date|travel date|check-?in|arrival on|\barrdt|arr_?date|arrivaldate/, (el) => el.tagName !== "SELECT" && setVal(el, dateFor(el, t.arrive))],
    ["Departure date", /depart(ure)? date|date of departure|date of exit|exit date|leav(e|ing)|return date|check-?out|\bdepdt|dep_?date|departuredate/, (el) => t.leave && el.tagName !== "SELECT" && setVal(el, dateFor(el, t.leave))],
    ["Length of stay", /length of stay|duration|no\.? of days|number of days|days of stay|period of stay|how many days|intended stay/, (el) => t.days && (el.tagName === "SELECT" ? pick(el, [String(t.days)]) : setVal(el, String(t.days)))],
    ["Port of entry", /port of entry|entry port|point of entry|place of entry|airport of arrival|arrival airport|arrival port|entry point|arriving at/, (el) => el.tagName === "SELECT" ? pick(el, [t.entry.code, t.entry.city]) : setVal(el, t.entry.code ? `${t.entry.city} (${t.entry.code})` : t.entry.city)],
    ["Port of exit", /port of exit|exit port|point of exit|place of exit|departure airport|exit point/, (el) => t.exit && (el.tagName === "SELECT" ? pick(el, [t.exit.code, t.exit.city]) : setVal(el, t.exit.code ? `${t.exit.city} (${t.exit.code})` : t.exit.city))],
    ["Country of departure", /country of (departure|boarding|embarkation|origin of travel)|coming from|last country|travell?ing from/, (el) => t.fromCountry && (el.tagName === "SELECT" ? pick(el, [t.fromCountry]) : setVal(el, t.fromCountry))],
    ["Boarding city", /port of (embarkation|boarding)|city of (boarding|embarkation|departure)|place of boarding|embark/, (el) => el.tagName === "SELECT" ? pick(el, [t.from.code, t.from.city, t.fromCountry]) : setVal(el, t.from.code ? `${t.from.city} (${t.from.code})` : t.from.city)],
    ["Travel mode", /mode of (travel|transport)|trvl ?mode|travel ?mode|means of transport/, (el) => el.tagName === "SELECT" && pick(el, ["air", "flight", "plane"])],
    ["Flight number", /flight ?(\/ ?vessel ?)?(no|number|#)|vessel ?(no|name)?|flightno|flight_no|flt ?no|vesselnm|transportation no/, (el) => t.flightIn && el.tagName !== "SELECT" && setVal(el, t.flightIn)],
    ["Arrival time", /arriv(al)? time|time of arrival|eta\b/, (el) => t.arriveTime && el.tagName !== "SELECT" && setVal(el, t.arriveTime)],
    ["Airline", /airline|carrier|mode of travel name/, (el) => t.airline && el.tagName !== "SELECT" && !/number|no\b/.test(text(el)) && setVal(el, t.airline)],
    ["Purpose", /purpose/, (el) => el.tagName === "SELECT" ? pick(el, ["tourism", "tourist", "holiday", "leisure", "vacation", "visit"]) : setVal(el, "Tourism")],
  ];
  const STAY = /hotel|accommodation|place of stay|where.{0,20}stay|address (in|during)|address of stay|staying at|lodging|host address/;
  const stayRules = t.stay ? [
    ["Stay type", /./, (el) => el.tagName === "SELECT" && [...el.options].some((o) => /hotel/i.test(o.textContent)) && pick(el, ["hotel/motel/rest house", "hotel", "resort", "hostel"])],
    ["Hotel name", /name/, (el) => t.stay.name && el.tagName !== "SELECT" && setVal(el, t.stay.name)],
    ["Stay postcode", /post ?code|postal|zip|pin ?code/, (el) => t.stay.postcode && el.tagName !== "SELECT" && setVal(el, t.stay.postcode)],
    ["Stay city", /city|town/, (el) => t.stay.city && (el.tagName === "SELECT" ? pick(el, [t.stay.city]) : setVal(el, t.stay.city))],
    ["Stay address", /address|street|line ?1|address1|^\s*$/, (el) => t.stay.address && el.tagName !== "SELECT" && !/2|line ?2|address2/.test(text(el)) && setVal(el, t.stay.address)],
  ] : [];
  const fields = [...document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=submit]):not([type=button]), select, textarea")].filter((el) => !el.disabled && el.offsetParent !== null && !el.value && (!el.readOnly || /dd|mm|yyyy|date|\bdt\b|dt$/i.test(`${el.placeholder} ${el.name} ${el.id}`)));
  for (const el of fields) {
    const txt = text(el);
    if (txt && stayRules.length && STAY.test(txt)) {
      for (const [label, re, fill] of stayRules) if (re.test(txt)) { let ok = false; try { ok = fill(el) !== false; } catch {} if (ok) { out.push(label); break; } }
      continue;
    }
    if (!txt || SKIP.test(txt.replace(/name of (the )?(hotel|airline)/, ""))) continue;
    for (const [label, re, fill] of rules) {
      if (re.test(txt)) { try { if (fill(el) !== false) out.push(label); } catch {} break; }
    }
  }
  return out;
}
