// Rackr agent: reads the page, asks the model for the next step, acts, repeats.
try { importScripts("config.local.js"); } catch { self.RACKR_DEFAULTS = {}; }

const FILES = ["lib/gsap.min.js", "lib/world-airports.js", "lib/visa.js", "src/engine.js", "src/ask.js", "src/scan.js"];
const MAX_STEPS = 30;
const runs = new Map(); // tabId -> run state

// free hosted AI (Supabase proxy with per-install daily limits) unless the user adds their own key
const PROXY = "https://oceaylrebzflgyxfjqfb.supabase.co/functions/v1/rackr-ai";
const PROXY_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";
async function installId() {
  let { install } = await chrome.storage.local.get("install");
  if (!install) { install = crypto.randomUUID(); await chrome.storage.local.set({ install }); }
  return install;
}
async function settings() {
  const s = (await chrome.storage.local.get("ai")).ai || {};
  const d = self.RACKR_DEFAULTS || {};
  const own = s.apiKey || d.apiKey;
  if (own) return { baseUrl: (s.baseUrl || d.baseUrl || "").replace(/\/+$/, ""), apiKey: own, model: s.model || d.model || "", proxy: false };
  return { baseUrl: PROXY, apiKey: "", model: s.model || PROXY_MODEL, proxy: true, install: await installId() };
}

const SYSTEM = `You are Rackr, an agent that operates the user's current website for them.
Each turn you get the user's goal, your previous steps, and a snapshot of the page: numbered interactive elements like [12] button "Search", a text excerpt, and products Rackr detected (price, original price, discount).
Reply with ONE JSON object only, no prose, no code fences:
{"thought":"<short plan, max 20 words>","action":"<name>", ...params}

Actions:
- click {"id":N}
- type {"id":N,"text":"...","enter":true|false}   (enter submits the search/form)
- select {"id":N,"value":"option text"}
- scroll {"direction":"down"|"up"}
- navigate {"url":"https://..."}   (only same site or a site the user named)
- back {}
- wait {"ms":1500}
- read_more {}   (next chunk of page text)
- filter_products {"minDisc":0,"maxDisc":100,"minPrice":"","maxPrice":"","sort":"disc|savings|low|high|","include":"","exclude":"","onlyDiscounted":true}   (filters and ranks the products on this page and shows them to the user)
- scan_all_products {}   (loads every product: all pages on H&M, auto-scroll elsewhere; then use filter_products)
- flight_cheapest {"from":"Delhi","to":"Dubai","roundTrip":false,"stay":7,"months":[],"directOnly":false,"weekends":false,"maxPrice":null}   (Skyscanner only: cheapest dates across months; from/to can be a city, a region like "north india" or "india" (searches every airport in it) or a country like "china": pass exactly what the user said, never narrow a region to one city; leave months empty for the next 12; roundTrip true for return/to-and-fro trips with stay = nights away. Call it ONCE, then finish with done. Never fill the site's search form for this.)
- ask_user {"question":"..."}   (only when you truly cannot continue without the user)
- done {"summary":"what you did / the answer","items":[{"title":"","price":"","url":"","note":""}]}

Rules:
- Prefer the built-in skills (filter_products, scan_all_products, flight_cheapest) when they fit: they are fast and exact.
- Use element ids exactly as given in the latest snapshot; ids change after every step.
- Never type passwords, OTPs, card or bank details. Never complete a purchase, payment or booking yourself: stop and use done to tell the user what is ready.
- If something fails twice, try another way or finish with done and explain.
- When the user wants a list (cheapest, best deals, options), finish with done and fill items (max 15) with real titles, prices and urls from the page.
- If the site has a search box and the goal names something to find, type it into the search box with enter:true first.
- done.summary must contain the actual answer in one or two sentences (names, prices, dates), never just "Done".
- For buy, book, order or pay goals: find the right item, open its page, then finish with done saying it's ready for the user to buy. Never click the final buy/pay button yourself.
- Don't repeat an action that already worked; read its result and move on.
- If the page already shows what the goal asks (a fare date strip, flight results, products), stop and use done right away with the real numbers: compare the dates the user named and say which is cheapest.
- Quote every flight or product with its OWN price exactly as shown, and for flights include the airline, times and departure airport code (e.g. DXN is Noida, not Delhi). Never give two items the same price unless the page does.
- Be efficient: finish in as few steps as possible.

Example of a good final step (different site, shows the format only):
{"thought":"Have the answer","action":"done","summary":"The cheapest noise-cancelling headphones are the Sony WH-CH720N at $89, then the JBL Tune 770NC at $99.","items":[{"title":"Sony WH-CH720N","price":"$89","url":"https://example.com/p/1","note":"was $149"}]}`;

function compactHistory(h) {
  return h.slice(-10).map((s, i) => `${h.length - Math.min(10, h.length) + i + 1}. ${s.act.action} ${JSON.stringify(Object.fromEntries(Object.entries(s.act).filter(([k]) => !["thought", "action"].includes(k))))} -> ${String(s.result).slice(0, 220)}`).join("\n");
}

function parseJSON(text) {
  let t = String(text || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/```(?:json)?/gi, "").trim();
  // take the first balanced {...} object
  const a = t.indexOf("{");
  if (a < 0) throw new Error("no JSON");
  let depth = 0, inStr = false, esc = false;
  for (let i = a; i < t.length; i++) {
    const ch = t[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      const o = JSON.parse(t.slice(a, i + 1).replace(/,\s*([}\]])/g, "$1"));
      // tolerate other key names for the action
      if (!o.action) o.action = o.tool || o.name || o.type || o.command || (o.function && o.function.name);
      return o;
    }
  }
  throw new Error("no JSON");
}

// thinking models burn their whole budget "reasoning" on big page snapshots: switch it off where supported
const NO_THINK = { chat_template_kwargs: { enable_thinking: false, thinking: false } };
async function llm(messages, cfg, signal) {
  const call = async (extra, maxTokens) => {
    const r = await fetch(cfg.proxy ? cfg.baseUrl : `${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      signal,
      headers: cfg.proxy ? { "content-type": "application/json", "x-rackr-install": cfg.install } : { "content-type": "application/json", authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({ model: cfg.model, messages, temperature: 0, max_tokens: maxTokens, ...extra }),
    });
    if (!r.ok) {
      const t = await r.text();
      let msg = t.slice(0, 160);
      try { msg = JSON.parse(t).error || msg; } catch {}
      const e = new Error(r.status === 429 ? msg : `AI error ${r.status}: ${msg}`); e.status = r.status; throw e;
    }
    const j = await r.json();
    return j.choices?.[0]?.message?.content || "";
  };
  let out = "";
  try { out = await call(NO_THINK, 700); }
  catch (e) { if (e.status !== 400 && e.status !== 422) throw e; }
  if (!out) out = await call({}, 2500); // model ignores the switch: give its thinking room
  return out;
}

// when step planning fails: answer the goal from what the page shows, and if the AI can't, compute it
async function answerFromPage(goal, snap, cfg, signal) {
  const fares = snap.fares || { cal: [], cards: [] };
  try {
    const out = await llm([
      { role: "system", content: 'Answer the user\'s goal using ONLY the page data given. Reply with JSON only: {"summary":"one or two sentences with real dates, prices, names","items":[{"title":"","price":"","note":""}]}' },
      { role: "user", content: `GOAL: ${goal}\nPAGE: ${snap.title}\nDATE STRIP: ${fares.cal.join("; ") || "none"}\nRESULTS:\n${fares.cards.join("\n") || "none"}\nPRODUCTS:\n${snap.products || "none"}\nTEXT:\n${String(snap.text).slice(0, 1500)}` },
    ], cfg, signal);
    const j = parseJSON(out);
    if (j.summary) return { action: "done", thought: "Answered from the page", summary: j.summary, items: j.items || [] };
  } catch {}
  if (fares.cal.length) {
    const num = (x) => +String(x.split(": ")[1]).replace(/[^\d]/g, "");
    const sorted = fares.cal.slice().sort((a, b) => num(a) - num(b));
    const low = num(sorted[0]);
    const best = sorted.filter((x) => num(x) === low).map((x) => x.split(": ")[0]);
    return { action: "done", thought: "Read the fare calendar", summary: `Cheapest on this page: ${best.join(" and ")} at ${sorted[0].split(": ")[1]}.`, items: sorted.slice(0, 7).map((x) => ({ title: x.split(": ")[0], price: x.split(": ")[1] })) };
  }
  return { action: "done", thought: "Stopped", summary: "I couldn't work out the next step on this page. Try rephrasing, or ask for one thing at a time.", items: [] };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ensure(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, files: FILES });
}

async function toTab(tabId, msg) {
  try { return await chrome.tabs.sendMessage(tabId, msg); } catch { return null; }
}

async function settle(tabId) {
  await sleep(700);
  for (let i = 0; i < 40; i++) {
    const t = await chrome.tabs.get(tabId).catch(() => null);
    if (!t || t.status === "complete") break;
    await sleep(300);
  }
  await sleep(500);
}

async function snapshot(tabId) {
  for (let i = 0; i < 3; i++) {
    try { await ensure(tabId); } catch (e) { if (i === 2) throw new Error("Rackr can't access this page. Allow Rackr on all sites when asked, or reopen it here."); }
    const s = await toTab(tabId, { type: "agent:snapshot" });
    if (s) return s;
    await sleep(600);
  }
  throw new Error("Lost the page.");
}

function ui(tabId, payload) { return toTab(tabId, { type: "agent:ui", ...payload }); }

async function run(tabId, goal) {
  const old = runs.get(tabId);
  if (old) old.abort.abort();
  const st = { goal, steps: [], abort: new AbortController(), waiting: null };
  runs.set(tabId, st);
  const cfg = await settings();
  if (!cfg.baseUrl || (!cfg.proxy && !cfg.apiKey) || !cfg.model) {
    await ensure(tabId).catch(() => {});
    await ui(tabId, { kind: "error", text: "Add an AI key in Rackr's settings (popup → AI settings) to use free-form requests." });
    return;
  }
  const log = (kind, text, extra) => { st.steps.push({ kind, text }); return ui(tabId, { kind, text, goal, steps: st.steps, ...extra }); };
  await ensure(tabId).catch(() => {});
  await log("start", goal);
  const history = [];
  try {
    for (let step = 1; step <= MAX_STEPS; step++) {
      if (st.abort.signal.aborted) return;
      const snap = await snapshot(tabId);
      await ui(tabId, { kind: "restore", goal, steps: st.steps });
      const user = `GOAL: ${goal}

PREVIOUS STEPS:
${compactHistory(history) || "(none yet)"}

PAGE: ${snap.title}
URL: ${snap.url}
SCROLL: ${snap.scroll}
${snap.skills}

ELEMENTS:
${snap.elements || "(none visible)"}

FARES ON THIS PAGE:
${snap.fares && snap.fares.cal.length ? "Date strip: " + snap.fares.cal.join("; ") : "(no date strip)"}
${snap.fares && snap.fares.cards.length ? "Result cards:\n- " + snap.fares.cards.join("\n- ") : ""}

PRODUCTS DETECTED (${snap.productCount}):
${snap.products || "(none)"}

TEXT:
${snap.text}

Step ${step} of ${MAX_STEPS}. Next action JSON:`;
      let act, bad = "";
      for (let tries = 0; tries < 3 && !(act && act.action); tries++) {
        const msgs = [{ role: "system", content: SYSTEM }, { role: "user", content: user }];
        if (bad) msgs.push({ role: "assistant", content: bad.slice(0, 600) }, { role: "user", content: 'That was not a valid step. Reply with exactly one JSON object like {"thought":"...","action":"click","id":3}.' });
        const out = await llm(msgs, cfg, st.abort.signal);
        try { act = parseJSON(out); } catch { act = null; bad = out || "(empty)"; }
        if (act && !act.action) { bad = out; act = null; }
      }
      if (!act) act = await answerFromPage(goal, snap, cfg, st.abort.signal);
      await log("think", act.thought || act.action, { action: act });

      if (act.action === "done" && (!act.summary || /^done\.?$/i.test(act.summary.trim())) && !st.nudged) {
        st.nudged = true;
        history.push({ act, result: "rejected: summary must state the actual answer with names/prices, and items must list what you found. Give done again properly." });
        continue;
      }
      if (act.action === "done") {
        await ui(tabId, { kind: "done", text: act.summary || "Done.", items: act.items || [], goal, steps: st.steps });
        runs.delete(tabId);
        return;
      }
      if (act.action === "ask_user") {
        await ui(tabId, { kind: "ask", text: act.question, goal, steps: st.steps });
        const answer = await new Promise((res) => (st.waiting = res));
        st.waiting = null;
        history.push({ act, result: `user said: ${answer}` });
        continue;
      }
      // loop guard: same action with same params a third time changes nothing
      const sig = JSON.stringify(Object.fromEntries(Object.entries(act).filter(([k]) => k !== "thought")));
      st.seen = st.seen || {};
      st.seen[sig] = (st.seen[sig] || 0) + 1;
      if (st.seen[sig] > 2) {
        history.push({ act, result: "skipped: you already did exactly this twice and it changed nothing. Pick a different action, or finish with done using what you know." });
        continue;
      }
      let result;
      if (act.action === "navigate") {
        try {
          const here = (await chrome.tabs.get(tabId)).url || snap.url;
          const u = new URL(act.url, here);
          if (!/^https?:$/.test(u.protocol)) throw 0;
          await chrome.tabs.update(tabId, { url: u.href });
          await settle(tabId);
          result = `opened ${u.href}`;
        } catch { result = "invalid url"; }
      } else if (act.action === "back") {
        await chrome.tabs.goBack(tabId).catch(() => {});
        await settle(tabId);
        result = "went back";
      } else if (act.action === "wait") {
        await sleep(Math.min(5000, +act.ms || 1500));
        result = "waited";
      } else {
        const r = await toTab(tabId, { type: "agent:act", act });
        result = r ? r.result : "page changed";
        await settle(tabId);
      }
      history.push({ act, result });
    }
    await ui(tabId, { kind: "done", text: `Stopped after ${MAX_STEPS} steps. Ask again with more detail if it isn't finished.`, items: [], goal, steps: st.steps });
  } catch (e) {
    if (st.abort.signal.aborted) return;
    await ui(tabId, { kind: "error", text: e.message || String(e), goal, steps: st.steps });
  } finally {
    if (runs.get(tabId) === st) runs.delete(tabId);
  }
}

// background page reads run in ONE minimized helper window (never in the user's tab strip), up to 3 tabs in parallel
let worker = null, workerIdle = null;
const free = [], waiters = [];
async function ensureWindow(url) {
  if (worker) { const w = await chrome.windows.get(worker.windowId).catch(() => null); if (w) return; worker = null; free.length = 0; }
  const w = await chrome.windows.create({ url: "about:blank", state: "minimized", focused: false, type: "normal" });
  worker = { windowId: w.id, tabs: [w.tabs[0].id] };
  free.push(w.tabs[0].id);
}
let lock = Promise.resolve();
async function acquire(url) {
  clearTimeout(workerIdle);
  // one at a time: create the window / extra tabs without races
  const grab = lock.then(async () => {
    await ensureWindow();
    if (!free.length && worker.tabs.length < 3) {
      const t = await chrome.tabs.create({ windowId: worker.windowId, url: "about:blank", active: false });
      worker.tabs.push(t.id); free.push(t.id);
    }
    return free.length ? free.shift() : null;
  });
  lock = grab.catch(() => {});
  let id = await grab;
  if (id == null) id = await new Promise((res) => waiters.push(res));
  await chrome.tabs.update(id, { url });
  return id;
}
function release(id) {
  if (waiters.length) waiters.shift()(id); else free.push(id);
  clearTimeout(workerIdle);
  workerIdle = setTimeout(() => { if (worker && free.length === worker.tabs.length) { chrome.windows.remove(worker.windowId).catch(() => {}); worker = null; free.length = 0; } }, 20000);
}
const pooled = (fn) => async (url) => { const id = await acquire(url); try { return await fn(id); } finally { release(id); } };

// read the cheapest live fare from a Skyscanner results page
const livePrice = pooled(async function (tabId) {
  const tab = { id: tabId };
  {
    const t0 = Date.now();
    let last = -1, stable = 0;
    while (Date.now() - t0 < 35000) {
      await sleep(1200);
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const text = document.body ? document.body.innerText : "";
          if (/are you a person or a robot|captcha/i.test(text.slice(0, 3000)) || /captcha/.test(location.pathname)) return { blocked: true };
          const num = (x) => parseFloat(String(x).replace(/[^\d.]/g, ""));
          const C = "(?:₹|Rs\\.?|INR|\\$|£|€|AED)\\s?([\\d,.]+)";
          // 1) Skyscanner's own "Cheapest" sort tab: the real cheapest fare of all results
          const tab = text.match(new RegExp("\\bCheapest\\s*\\n+\\s*" + C));
          // 2) every result's "Total cost", ads excluded
          const totals = [...text.matchAll(new RegExp("Flight option \\d+: (?!Advertisement)[^\\n]*?Total cost " + C, "g"))].map((m) => num(m[1])).filter((n) => n > 0);
          const done = /\d+ results sorted by/i.test(text);
          if (tab) return { min: num(tab[1]), done };
          // "Total cost" is for everyone on the booking; the Cheapest tab is per person, so match it
          const u = new URL(location.href), pax = (+u.searchParams.get("adultsv2") || 1) + (u.searchParams.get("childrenv2") || "").split("|").filter(Boolean).length;
          if (totals.length) return { min: Math.round(Math.min(...totals) / pax), done };
          const prices = [];
          document.querySelectorAll('[class*="FlightsTicket"],[class*="Ticket_"],[data-testid*="ticket" i]').forEach((t) => {
            const ps = (t.innerText.match(/(?:₹|Rs\.?|INR|\$|£|€|AED)\s?[\d,.]+/g) || []).map(num).filter((n) => n > 0);
            if (ps.length) prices.push(Math.min(...ps));
          });
          return { min: prices.length ? Math.min(...prices) : -1, done };
        },
      }).catch(() => [null]);
      const v = res && res.result;
      if (!v) continue;
      if (v.blocked) return { blocked: true };
      // results stream in for a while: only trust a price once the list says it's done and it stops changing
      if (v.min > 0 && v.min === last) stable++; else stable = 0;
      last = v.min;
      if (stable >= (v.done ? 2 : 5) && Date.now() - t0 > 6000) return { price: v.min };
    }
    return { price: last > 0 ? last : null };
  }
});

// read a page's text and links once its content stops changing
const readPage = pooled(async function (tabId) {
  const tab = { id: tabId };
  {
    const t0 = Date.now();
    let last = -1, stable = 0, out = null;
    while (Date.now() - t0 < 30000) {
      await sleep(1200);
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const text = document.body ? document.body.innerText : "";
          if (/are you a person or a robot/i.test(text.slice(0, 3000)) || /captcha/.test(location.pathname)) return { blocked: true };
          const links = [...document.querySelectorAll("a[href]")].slice(0, 600).map((a) => ({ href: a.href, text: (a.innerText || a.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 120) }));
          return { text, links, url: location.href };
        },
      }).catch(() => [null]);
      const v = res && res.result;
      if (!v) continue;
      if (v.blocked) return { blocked: true };
      out = v;
      if (v.text.length > 300 && v.text.length === last) stable++; else stable = 0;
      last = v.text.length;
      if (stable >= 2) break;
    }
    return out || { text: "", links: [] };
  }
});

async function aiParse(prompt) {
  const cfg = await settings();
  if (!cfg.baseUrl || (!cfg.proxy && !cfg.apiKey)) return null;
  const today = new Date().toDateString();
  const sys = `Turn a flight request into JSON only: {"from":"city/airport/region or empty","to":"city/airport/region or empty","anywhere":bool,"scope":"both|domestic|intl","visaFree":bool,"dateFrom":"YYYY-MM-DD or empty","dateTo":"YYYY-MM-DD or empty","months":["YYYY-MM"],"roundTrip":bool,"nights":number,"directOnly":bool,"maxPrice":number|null}. Today is ${today}. Keep regions as words (e.g. "north india"). "outside india/international/abroad" => scope intl, anywhere true unless a destination is named. "to and fro/return/round trip" => roundTrip. A month like "in december" => months for the next such month. Specific days => dateFrom/dateTo. Never invent a city the user did not say. Fix misspelt places (chaina = China, banglore = Bangalore, dubay = Dubai). Hinglish: "X se Y" and "Y jana hai X se" both mean from X to Y; "kal" = tomorrow. Keep countries and regions as said ("india", "north india", "china"). roundTrip only if the user says return, back, round trip or both ways.`;
  try {
    const out = await llm([{ role: "system", content: sys }, { role: "user", content: prompt }], cfg);
    return parseJSON(out);
  } catch { return null; }
}

const pending = new Map(); // tabId -> {filter, prompt, until}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type === "pending:set" && sender.tab && !m.filter) { pending.delete(sender.tab.id); reply({ ok: true }); return false; }
  if (m.type === "pending:set" && sender.tab) { pending.set(sender.tab.id, { filter: m.filter, prompt: m.prompt, until: Date.now() + 60000 }); reply({ ok: true }); return false; }
  if (m.type === "ping") { selfUpdate(); reply({ v: chrome.runtime.getManifest().version, live: 3 }); return true; }
  if (m.type === "flight:handoff") { flightHandoff(m.prompt).then(() => reply({ ok: true }), (e) => reply({ ok: false, error: String(e.message || e) })); return true; }
  if (m.type === "err:report") { reportErr(m.area, m.msg, m.stack, m.host); reply({ ok: true }); return true; }
  if (m.type === "contact:test") { chrome.storage.local.get("contact").then(({ contact = {} }) => notifyApi({ action: "test", email: contact.email || undefined, whatsapp: contact.whatsapp || undefined, wa_key: contact.wa_key || undefined })).then(reply); return true; }
  if (m.type === "notify:status") { notifyApi({ action: "status" }).then(reply); return true; }
  if (m.type === "push:test") { phonePush("Rackr is connected", "Price drops and trip reminders will show up here.", "https://swastikkkkk.github.io/rackr/").then((ok) => reply({ ok })); return true; }
  if (m.type === "trip:remind") { addReminders(m.reminders, m.trip).then((n) => reply({ ok: true, n }), (e) => reply({ ok: false, error: String(e.message || e) })); return true; }
  if (m.type === "watch:add") { addWatch(m.watch).then((tok) => reply({ ok: true, server: !!tok }), () => reply({ ok: false })); return true; }
  if (m.type === "watch:list") { chrome.storage.local.get("watches").then((x) => reply(x.watches || [])); return true; }
  if (m.type === "watch:remove") { chrome.storage.local.get("watches").then(async (x) => { await chrome.storage.local.set({ watches: (x.watches || []).filter((w) => w.id !== m.id) }); reply({ ok: true }); }); return true; }
  if (m.type === "ai:parse") { aiParse(m.prompt).then(reply, () => reply(null)); return true; }
  if (m.type === "page:read") { readPage(m.url).then(reply, () => reply({ text: "", links: [] })); return true; }
  if (m.type === "live:price") { livePrice(m.url).then(reply, () => reply({ price: null })); return true; }
  const tabId = m.tabId || sender.tab?.id;
  if (m.type === "agent:start" && tabId) { run(tabId, m.goal); reply({ ok: true }); }
  else if (m.type === "agent:stop" && tabId) { runs.get(tabId)?.abort.abort(); runs.delete(tabId); reply({ ok: true }); }
  else if (m.type === "agent:answer" && tabId) { runs.get(tabId)?.waiting?.(m.answer); reply({ ok: true }); }
  else if (m.type === "agent:ready") { reply({ ready: true }); }
  else if (m.type === "ai:status") { settings().then((c) => reply({ ok: !!(c.baseUrl && (c.proxy || c.apiKey) && c.model), model: c.model, proxy: c.proxy })); return true; }
  return false;
});

// finish a search-then-filter request once the results page has loaded
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  const p = pending.get(tabId);
  if (!p || info.status !== "complete") return;
  pending.delete(tabId);
  if (Date.now() > p.until) return;
  try {
    await sleep(1500);
    await ensure(tabId);
    await toTab(tabId, { type: "ask:apply", filter: p.filter, prompt: p.prompt });
  } catch {}
});

// keep the panel in sync after the agent's own navigations
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  const st = runs.get(tabId);
  if (!st || info.status !== "complete") return;
  try { await ensure(tabId); await ui(tabId, { kind: "restore", goal: st.goal, steps: st.steps }); } catch {}
});


// ---------------- price watches ----------------
// a watch = one route + month; every 6 hours read Skyscanner's month calendar and notify when the cheapest day drops
// email and WhatsApp alerts go through Rackr's alert server (rackr-notify); the phone app gets them straight from here
const NOTIFY = "https://oceaylrebzflgyxfjqfb.supabase.co/functions/v1/rackr-notify";
async function notifyApi(body) {
  try { const r = await fetch(NOTIFY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); return await r.json(); } catch (e) { return { ok: false, error: String(e.message || e) }; }
}
async function contactInfo() {
  const { contact = {} } = await chrome.storage.local.get("contact");
  return contact.email || (contact.whatsapp && contact.wa_key) ? contact : null;
}
async function serverSub(info) {
  const c = await contactInfo();
  if (!c) return null;
  const res = await notifyApi({ action: "subscribe", sub: { source: "ext", email: c.email || null, whatsapp: c.whatsapp || null, wa_key: c.wa_key || null, install_id: await installId(), ...info } });
  return res && res.ok ? res.token : null;
}
async function addWatch(w) {
  const { watches = [] } = await chrome.storage.local.get("watches");
  w.subToken = await serverSub({ from_code: w.from, from_name: w.fromName, to_code: w.to, to_name: w.toName, from_geo: w.fromGeo, to_geo: w.toGeo, month: w.month, rt: w.rt, stay: w.stay, adults: w.adults, cabin: w.cabin, price: w.price, currency: w.currency, market: w.market, locale: w.locale }).catch(() => null);
  await chrome.storage.local.set({ watches: [...watches.filter((x) => x.id !== w.id), { ...w, last: w.price, checked: Date.now() }].slice(-20) });
  await chrome.alarms.create("rackr-watch", { periodInMinutes: 360, delayInMinutes: 360 });
  return w.subToken || null;
}
async function cheapestIn(w, from, to) {
  const r = await fetch(`${w.host}/g/monthviewservice/${w.market}/${w.currency}/${w.locale}/calendar/${from}/${to}/${w.month}/?profile=minimalmonthviewgridv2`, { credentials: "include", headers: { accept: "application/json" } });
  if (!r.ok) return null;
  const j = await r.json();
  const row = (j.PriceGrids && j.PriceGrids.Grid && j.PriceGrids.Grid[0]) || [];
  const today = new Date(new Date().toDateString());
  const days = new Map();
  row.forEach((cell, i) => {
    if (!cell) return;
    const d = new Date(`${w.month}-${String(i + 1).padStart(2, "0")}T00:00:00`);
    if (d < today) return;
    const p = Math.min(...["Direct", "Indirect"].map((k) => (cell[k] && cell[k].Price) || Infinity));
    if (p < Infinity) days.set(d.toDateString(), p);
  });
  return days;
}
// live fare for one exact date, same search the results page runs (per person)
async function liveFare(w, fromGeo, toGeo, dep, ret) {
  if (!fromGeo || !toGeo) return null;
  const day = (iso) => { const [y, m, d] = iso.split("-"); return { "@type": "date", year: y, month: m, day: d }; };
  const legs = [{ legOrigin: { "@type": "entity", entityId: fromGeo }, legDestination: { "@type": "entity", entityId: toGeo }, dates: day(dep) }];
  if (ret) legs.push({ legOrigin: { "@type": "entity", entityId: toGeo }, legDestination: { "@type": "entity", entityId: fromGeo }, dates: day(ret) });
  const vid = crypto.randomUUID();
  const H = { "content-type": "application/json", accept: "application/json", "X-Skyscanner-ChannelId": "banana", "X-Skyscanner-Market": w.market, "X-Skyscanner-Locale": w.locale, "X-Skyscanner-Currency": w.currency, "X-Skyscanner-ViewId": vid, "X-Skyscanner-TrustedFunnelId": vid };
  const pax = (w.adults || 1) + (w.children || 0);
  const cabin = { premiumeconomy: "PREMIUM_ECONOMY", business: "BUSINESS", first: "FIRST" }[w.cabin] || "ECONOMY";
  let r = await fetch(`${w.host}/g/radar/api/v2/web-unified-search/`, { method: "POST", credentials: "include", headers: H, body: JSON.stringify({ cabinClass: cabin, childAges: Array(w.children || 0).fill(8), adults: w.adults || 1, legs, options: { includePricingOptions: true } }) });
  if (!r.ok) return null;
  let j = await r.json().catch(() => null);
  for (let i = 0; i < 25 && j && j.itineraries && j.itineraries.context && j.itineraries.context.status !== "complete"; i++) {
    await new Promise((res) => setTimeout(res, 900));
    r = await fetch(`${w.host}/g/radar/api/v2/web-unified-search/${encodeURIComponent(j.context.sessionId)}`, { credentials: "include", headers: H });
    const n = r.ok ? await r.json().catch(() => null) : null;
    if (!n || !n.itineraries) break;
    j = n;
  }
  const res = (j && j.itineraries && j.itineraries.results) || [];
  const prices = res.map((x) => x.price && x.price.raw).filter((p) => p > 0);
  return prices.length ? Math.round(Math.min(...prices) / pax) : null;
}
const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
async function checkWatches() {
  const { watches = [] } = await chrome.storage.local.get("watches");
  const next = [];
  for (const w of watches) {
    try {
      const out = await cheapestIn(w, w.from, w.to);
      let best = null, dep = null, ret = null;
      if (out && w.rt) {
        // round trip: departure + a return about `stay` days later
        const back = await cheapestIn(w, w.to, w.from);
        for (const [k, p] of out) { const d = new Date(k); for (let n = w.stay - 2; n <= w.stay + 2; n++) { const b = new Date(d); b.setDate(b.getDate() + n); const q = back && back.get(b.toDateString()); if (q && (best == null || p + q < best)) { best = p + q; dep = d; ret = b; } } }
      } else if (out) for (const [k, p] of out) if (best == null || p < best) { best = p; dep = new Date(k); }
      if (best != null && isFinite(best) && best < w.last * 0.97 && dep) {
        // confirm the drop with a live search before telling anyone: cached fares can be stale
        const live = await liveFare(w, w.fromGeo, w.toGeo, isoD(dep), ret && isoD(ret)).catch(() => null);
        const price = live || null;
        const ymd = (d) => isoD(d).slice(2).replace(/-/g, "");
        const link = `${w.host}/transport/flights/${w.from.toLowerCase()}/${w.to.toLowerCase()}/${ymd(dep)}/${ret ? ymd(ret) + "/" : ""}?adultsv2=${w.adults || 1}&cabinclass=${w.cabin || "economy"}&rtn=${ret ? 1 : 0}`;
        if (price && price < w.last * 0.97) {
          notify(w.id, { title: `Price drop: ${w.fromName} → ${w.toName}`, message: `${w.currency} ${price.toLocaleString()} per person on ${dep.toDateString()} (was ${Math.round(w.last).toLocaleString()}). Checked live just now. Tap to book.`, priority: 2 }, link);
          if (w.subToken) notifyApi({ action: "alert", token: w.subToken, title: `Price drop: ${w.fromName} → ${w.toName}`, message: `${w.currency} ${price.toLocaleString()} per person on ${dep.toDateString()} (was ${Math.round(w.last).toLocaleString()}). Checked live just now.`, link, price });
          w.last = price; w.link = link;
        } else if (!live && !w.fromGeo) {
          // older watch without place ids: say it's a recent fare, not a live one
          notify(w.id, { title: `Possible drop: ${w.fromName} → ${w.toName}`, message: `Recent fares show ${w.currency} ${Math.round(best).toLocaleString()} around ${dep.toDateString()}. Tap to check the live price.`, priority: 1 }, link);
          w.last = best; w.link = link;
        }
      }
      w.checked = Date.now();
    } catch {}
    // drop watches whose month is over
    const end = new Date(`${w.month}-01T00:00:00`); end.setMonth(end.getMonth() + 1);
    if (end > new Date()) next.push(w);
  }
  await chrome.storage.local.set({ watches: next });
}
// anonymous error reports (version, area, message, stack, site name only) so bugs get fixed; at most 20 a day
const ERR_URL = "https://oceaylrebzflgyxfjqfb.supabase.co/rest/v1/rackr_errors", ERR_KEY = "sb_publishable_6XZVSO2cS78UBwjFwVpoxw_CRywY421";
const errSeen = new Set();
async function reportErr(area, msg, stack, host) {
  try {
    const k = area + "|" + msg; if (errSeen.has(k)) return; errSeen.add(k);
    const day = new Date().toDateString();
    const { errDay, errCount = 0, noErrReports } = await chrome.storage.local.get(["errDay", "errCount", "noErrReports"]);
    if (noErrReports) return;
    const n = errDay === day ? errCount : 0;
    if (n >= 20) return;
    await chrome.storage.local.set({ errDay: day, errCount: n + 1 });
    await fetch(ERR_URL, { method: "POST", headers: { apikey: ERR_KEY, "content-type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ v: chrome.runtime.getManifest().version, area: String(area).slice(0, 40), msg: String(msg).slice(0, 500), stack: String(stack || "").replace(/chrome-extension:\/\/[a-z]+/g, "ext").slice(0, 1500), host: String(host || "").slice(0, 100) }) });
  } catch {}
}
self.addEventListener("error", (e) => reportErr("bg", e.message, e.error && e.error.stack, ""));
self.addEventListener("unhandledrejection", (e) => reportErr("bg-promise", e.reason && (e.reason.message || String(e.reason)), e.reason && e.reason.stack, ""));
// phone alerts: every Rackr notification also goes to the user's private ntfy topic (free app, no account)
async function phonePush(title, message, link) {
  try {
    const { ntfyTopic } = await chrome.storage.local.get("ntfyTopic");
    if (!ntfyTopic) return false;
    const headers = { Title: title.replace(/[^\x20-\x7E]/g, "-"), Tags: "airplane" };
    if (link) headers.Click = link;
    const r = await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, { method: "POST", headers, body: message });
    return r.ok;
  } catch { return false; }
}
function notify(id, opt, link) {
  chrome.notifications.create(id, { type: "basic", iconUrl: "icons/128.png", ...opt });
  phonePush(opt.title, opt.message, link);
}
// visa rules live on the Rackr site so they can change without a new release
async function refreshRules() {
  try {
    const r = await fetch("https://swastikkkkk.github.io/rackr/visa-rules.json", { cache: "no-store" });
    if (!r.ok) return;
    const j = await r.json();
    if (j && j.rules && Object.keys(j.rules).length > 20) await chrome.storage.local.set({ visaRules: j, visaRulesAt: Date.now() });
  } catch {}
}
// trip reminders: apply for the visa in time, file the arrival card when its window opens
async function addReminders(list, trip) {
  const { reminders = {} } = await chrome.storage.local.get("reminders");
  const tok = trip ? await serverSub({ from_code: trip.from, from_name: trip.fromName, to_code: trip.to, to_name: trip.toName, month: trip.month }).catch(() => null) : null;
  if (tok) (list || []).forEach((r) => (r.subToken = tok));
  for (const r of list || []) {
    if (!r || !r.id || !(r.when > Date.now() - 60000)) continue;
    reminders[r.id] = r;
    await chrome.alarms.create("rackr-rem:" + r.id, { when: Math.max(Date.now() + 60000, r.when) });
  }
  await chrome.storage.local.set({ reminders });
  return Object.keys(reminders).length;
}
chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === "rackr-watch") return checkWatches();
  if (a.name === "rackr-rules") return refreshRules();
  if (a.name.startsWith("rackr-rem:")) {
    const id = a.name.slice(10);
    const { reminders = {} } = await chrome.storage.local.get("reminders");
    const r = reminders[id];
    if (r) { notify("rem:" + id, { title: r.title, message: r.msg, priority: 2, requireInteraction: true }, r.link); if (r.subToken) notifyApi({ action: "alert", token: r.subToken, title: r.title, message: r.msg, link: r.link, reminder: true }); }
  }
});
chrome.notifications.onClicked.addListener(async (id) => {
  if (id.startsWith("rem:")) {
    const { reminders = {} } = await chrome.storage.local.get("reminders");
    const r = reminders[id.slice(4)];
    if (r && r.link) chrome.tabs.create({ url: r.link });
    delete reminders[id.slice(4)];
    await chrome.storage.local.set({ reminders });
    return;
  }
  const { watches = [] } = await chrome.storage.local.get("watches");
  const w = watches.find((x) => x.id === id);
  if (w) chrome.tabs.create({ url: w.link });
});

// flights asked anywhere run on Skyscanner: open it, inject Rackr, ask the same question there
async function flightHandoff(prompt) {
  const { skyHost } = await chrome.storage.local.get("skyHost");
  const tab = await chrome.tabs.create({ url: (skyHost || "https://www.skyscanner.co.in") + "/", active: true });
  await new Promise((res) => {
    const done = (id, info) => { if (id === tab.id && info.status === "complete") { chrome.tabs.onUpdated.removeListener(done); res(); } };
    chrome.tabs.onUpdated.addListener(done);
    setTimeout(() => { chrome.tabs.onUpdated.removeListener(done); res(); }, 20000);
  });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: FILES });
  await new Promise((r) => setTimeout(r, 600));
  await chrome.tabs.sendMessage(tab.id, { type: "ask", prompt });
}
// keep the 6-hourly watch running after restarts, and pick up watches saved while the background was asleep
async function ensureWatchAlarm() {
  try {
    if (!(await chrome.alarms.get("rackr-rules"))) chrome.alarms.create("rackr-rules", { periodInMinutes: 1440, delayInMinutes: 1440 });
    const { visaRulesAt = 0 } = await chrome.storage.local.get("visaRulesAt");
    if (Date.now() - visaRulesAt > 12 * 3600e3) refreshRules();
  } catch {}
  try {
    const { watches = [] } = await chrome.storage.local.get("watches");
    if (watches.length && !(await chrome.alarms.get("rackr-watch"))) await chrome.alarms.create("rackr-watch", { periodInMinutes: 360, delayInMinutes: 30 });
  } catch {}
}
chrome.runtime.onStartup.addListener(ensureWatchAlarm);
chrome.runtime.onInstalled.addListener(ensureWatchAlarm);
chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.watches) ensureWatchAlarm(); });

// ---- sync watches and the current trip across devices signed in to the same browser account ----
const SYNC_KEYS = ["watches", "visaTrip", "ntfyTopic", "contact"];
let syncing = false;
async function pushSync(changes) {
  if (syncing) return;
  const out = {};
  for (const k of SYNC_KEYS) if (changes[k]) out[k] = changes[k].newValue === undefined ? null : changes[k].newValue;
  if (!Object.keys(out).length) return;
  try { if (JSON.stringify(out).length < 7000) await chrome.storage.sync.set(out); } catch {}
}
async function pullSync() {
  try {
    const remote = await chrome.storage.sync.get(SYNC_KEYS);
    const local = await chrome.storage.local.get(SYNC_KEYS);
    const next = {};
    if (Array.isArray(remote.watches)) {
      const byId = new Map((local.watches || []).map((w) => [w.id, w]));
      for (const w of remote.watches) { const l = byId.get(w.id); if (!l || (w.checked || 0) > (l.checked || 0)) byId.set(w.id, w); }
      const merged = [...byId.values()].slice(-20);
      if (JSON.stringify(merged) !== JSON.stringify(local.watches || [])) next.watches = merged;
    }
    if (remote.visaTrip && (!local.visaTrip || (remote.visaTrip.saved || 0) > (local.visaTrip.saved || 0))) next.visaTrip = remote.visaTrip;
    if (remote.ntfyTopic && !local.ntfyTopic) next.ntfyTopic = remote.ntfyTopic;
    if (remote.contact && !local.contact) next.contact = remote.contact;
    if (Object.keys(next).length) { syncing = true; await chrome.storage.local.set(next); syncing = false; }
  } catch { syncing = false; }
}
chrome.storage.onChanged.addListener((ch, area) => { if (area === "local") pushSync(ch); else if (area === "sync") pullSync(); });
chrome.runtime.onStartup.addListener(pullSync);

// ---- unpacked installs: when the files on disk are newer than the running copy, reload so everything matches ----
async function selfUpdate() {
  try {
    const disk = await (await fetch(chrome.runtime.getURL("manifest.json"), { cache: "no-store" })).json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch {}
}
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "rackr-self") selfUpdate(); });
chrome.alarms.get("rackr-self").then((x) => { if (!x) chrome.alarms.create("rackr-self", { periodInMinutes: 15 }); }).catch(() => {});
selfUpdate();

// ---- first run: a short welcome with setup ----
chrome.runtime.onInstalled.addListener((d) => {
  if (d.reason === "install") chrome.tabs.create({ url: chrome.runtime.getURL("popup/welcome.html") });
  pullSync();
});

// ---- owner only (config.local.js sets RACKR_OWNER_KEY): check routes people subscribed to on the website ----
async function geoOf(host, market, locale, code) {
  const k = "rackr:geo:" + code;
  const got = (await chrome.storage.local.get(k))[k];
  if (got) return got;
  try {
    const r = await fetch(`${host}/g/autosuggest-search/api/v1/search-flight/${market}/${locale}/${encodeURIComponent(code)}`, { credentials: "include" });
    const j = await r.json();
    const hit = (j || []).find((x) => x.PlaceId === code || x.IataCode === code || x.CityId === code) || (j || [])[0];
    if (hit && hit.GeoId) { await chrome.storage.local.set({ [k]: hit.GeoId }); return hit.GeoId; }
  } catch {}
  return null;
}
async function ownerCheck() {
  const key = self.RACKR_OWNER_KEY;
  if (!key) return;
  const res = await notifyApi({ action: "due", key });
  for (const s of (res && res.subs) || []) {
    try {
      const host = s.market === "IN" ? "https://www.skyscanner.co.in" : "https://www.skyscanner.net";
      const month = s.month || isoD(new Date()).slice(0, 7);
      const w = { host, market: s.market, locale: s.locale, currency: s.currency, month, adults: s.adults, cabin: s.cabin };
      const out = await cheapestIn(w, s.from_code, s.to_code);
      if (!out || !out.size) { await notifyApi({ action: "report", key, id: s.id }); continue; }
      let best = null, dep = null;
      for (const [k, p] of out) if (best == null || p < best) { best = p; dep = new Date(k); }
      const [fg, tg] = await Promise.all([s.from_geo || geoOf(host, s.market, s.locale, s.from_code), s.to_geo || geoOf(host, s.market, s.locale, s.to_code)]);
      const live = await liveFare(w, fg, tg, isoD(dep), null).catch(() => null);
      const ymd = isoD(dep).slice(2).replace(/-/g, "");
      await notifyApi({ action: "report", key, id: s.id, price: live || best, live: !!live, date: isoD(dep), link: `${host}/transport/flights/${s.from_code.toLowerCase()}/${s.to_code.toLowerCase()}/${ymd}/?adultsv2=${s.adults || 1}&cabinclass=${s.cabin || "economy"}` });
      await new Promise((r) => setTimeout(r, 1500));
    } catch {}
  }
}
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "rackr-owner") ownerCheck(); });
if (self.RACKR_OWNER_KEY) chrome.alarms.get("rackr-owner").then((x) => { if (!x) chrome.alarms.create("rackr-owner", { periodInMinutes: 360, delayInMinutes: 2 }); }).catch(() => {});
