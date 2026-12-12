import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Rackr alerts: route subscriptions, delivery (email, WhatsApp, phone app), unsubscribe,
// and the owner's browser checking website subscriptions (Skyscanner blocks server requests).
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const FN = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rackr-notify`;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const esc = (s: string) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

// settings live in rackr_config (service role only): owner_key, owner_ntfy, owner_email, brevo_key, resend_key, sender, gas_url, gas_key
let CFG: Record<string, string> = {}, cfgAt = 0;
async function cfg() {
  if (Date.now() - cfgAt < 60e3) return CFG;
  const { data } = await db.from("rackr_config").select("k,v");
  CFG = Object.fromEntries((data || []).map((r: any) => [r.k, r.v]));
  cfgAt = Date.now();
  return CFG;
}
const emailReady = (c: Record<string, string>) => !!(c.brevo_key || c.resend_key || c.gas_url);

async function sendEmail(to: string, subject: string, text: string, link?: string, unsub?: string) {
  if (!to) return "skipped";
  const c = await cfg();
  const html = `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:auto;color:#1d1d1f"><h2 style="font-size:20px;margin:0 0 12px">${esc(subject)}</h2><p style="font-size:15px;line-height:1.5;white-space:pre-line">${esc(text)}</p>${link ? `<p><a href="${esc(link)}" style="display:inline-block;background:#1d1d1f;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:600">Open</a></p>` : ""}<p style="font-size:12px;color:#86868b;margin-top:24px">Rackr alerts${unsub ? ` · <a href="${esc(unsub)}" style="color:#86868b">Unsubscribe</a>` : ""}</p></div>`;
  try {
    if (c.brevo_key) {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": c.brevo_key, "content-type": "application/json" }, body: JSON.stringify({ sender: { name: "Rackr", email: c.sender || c.owner_email || "swastikdutt@gmail.com" }, to: [{ email: to }], subject, htmlContent: html, textContent: text + (link ? `\n${link}` : "") }) });
      return r.ok ? "sent" : `brevo ${r.status}`;
    }
    if (c.resend_key) {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${c.resend_key}`, "content-type": "application/json" }, body: JSON.stringify({ from: c.sender || "Rackr <onboarding@resend.dev>", to: [to], subject, html, text }) });
      return r.ok ? "sent" : `resend ${r.status}`;
    }
    if (c.gas_url) {
      const r = await fetch(c.gas_url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: c.gas_key, to, subject, html, text }), redirect: "follow" });
      const j = await r.json().catch(() => null);
      return j?.ok ? "sent" : `gas ${j?.error || r.status}`;
    }
  } catch { return "error"; }
  return "not configured";
}
async function sendWhatsApp(phone: string, key: string, text: string) {
  if (!phone || !key) return "skipped";
  try {
    const r = await fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone.replace(/^\+/, ""))}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(key)}`);
    const t = (await r.text()).slice(0, 400);
    return r.ok && /queued|sent|message/i.test(t) && !/error|invalid|apikey is not/i.test(t) ? "sent" : "failed";
  } catch { return "error"; }
}
async function sendNtfy(topic: string, title: string, text: string, link?: string) {
  if (!topic) return "skipped";
  const h: Record<string, string> = { Title: title.replace(/[^\x20-\x7E]/g, "-"), Tags: "airplane" };
  if (link) h.Click = link;
  try { const r = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, { method: "POST", headers: h, body: text }); return r.ok ? "sent" : "failed"; } catch { return "error"; }
}
async function deliver(s: any, title: string, text: string, link?: string) {
  const unsub = s.token && s.token !== "test" ? `${FN}?u=${s.token}` : undefined;
  const [email, whatsapp, ntfy] = await Promise.all([
    sendEmail(s.email, title, text, link, unsub),
    sendWhatsApp(s.whatsapp, s.wa_key, `${title}\n${text}${link ? `\n${link}` : ""}${unsub ? `\nStop: ${unsub}` : ""}`),
    sendNtfy(s.ntfy, title, text, link),
  ]);
  return { email, whatsapp, ntfy };
}
const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const routeOf = (s: any) => `${s.from_name || s.from_code} → ${s.to_name || s.to_code}${s.month ? `, ${monthName(s.month)}` : ""}${s.rt ? " (return)" : ""}`;
const money = (s: any, n: number) => `${s.currency || "INR"} ${Math.round(n).toLocaleString("en-IN")}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);
  const u = url.searchParams.get("u");
  if (req.method === "GET" && u) {
    const { data } = await db.from("rackr_subs").update({ active: false }).eq("token", u).select("from_name,to_name,from_code,to_code,month,rt").maybeSingle();
    const msg = data ? `You won't get more alerts for ${esc(routeOf(data))}.` : "This alert was already removed.";
    return new Response(`<!doctype html><meta charset="utf-8"><meta name=viewport content="width=device-width,initial-scale=1"><title>Unsubscribed</title><body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;display:grid;place-items:center;min-height:90vh;color:#1d1d1f;margin:0"><div style="max-width:420px;text-align:center;padding:24px"><h1 style="font-size:28px">Unsubscribed</h1><p>${msg}</p><p><a href="https://swastikkkkk.github.io/rackr/" style="color:#0a66d8">Rackr</a></p></div>`, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  const c = await cfg();
  if (req.method !== "POST") return json({ ok: true, email: emailReady(c) });
  let b: any = {};
  try { b = await req.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }
  const owner = b.key && c.owner_key && b.key === c.owner_key;

  if (b.action === "status") return json({ ok: true, email: emailReady(c) });

  if (b.action === "test") {
    // fixed text only, and capped so it can't be used to spam: 3 per contact and 15 per IP a day
    const contact = String(b.email || b.whatsapp || b.ntfy || "").toLowerCase().slice(0, 200);
    if (!contact) return json({ ok: false, error: "nothing to test" }, 400);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim().slice(0, 64);
    const since = new Date(Date.now() - 864e5).toISOString();
    const [{ count: byC }, { count: byIp }] = await Promise.all([db.from("rackr_sends").select("id", { count: "exact", head: true }).eq("contact", contact).gte("at", since), db.from("rackr_sends").select("id", { count: "exact", head: true }).eq("ip", ip).gte("at", since)]);
    if ((byC || 0) >= 3 || (byIp || 0) >= 15) return json({ ok: false, error: "Test limit reached for today." }, 429);
    await db.from("rackr_sends").insert({ contact, ip });
    const sent = await deliver({ email: b.email, whatsapp: b.whatsapp, wa_key: b.wa_key, ntfy: b.ntfy, token: "test" }, "Rackr alerts are working", "Price drops and trip reminders will reach you here.", "https://swastikkkkk.github.io/rackr/");
    return json({ ok: true, sent, emailReady: emailReady(c) });
  }

  if (b.action === "subscribe") {
    const s = b.sub || {};
    const email = s.email ? String(s.email).trim().toLowerCase() : null;
    const whatsapp = s.whatsapp ? String(s.whatsapp).replace(/[\s()-]/g, "") : null;
    if (!email && !(whatsapp && s.wa_key) && !s.ntfy) return json({ ok: false, error: "Add an email, a WhatsApp number with its CallMeBot key, or a phone-app topic." }, 400);
    if (!s.from_code || !s.to_code) return json({ ok: false, error: "Route missing." }, 400);
    const since = new Date(Date.now() - 864e5).toISOString();
    let q = db.from("rackr_subs").select("id", { count: "exact", head: true }).gte("created_at", since);
    q = email ? q.eq("email", email) : whatsapp ? q.eq("whatsapp", whatsapp) : q.eq("ntfy", s.ntfy);
    const { count } = await q;
    if ((count || 0) >= 20) return json({ ok: false, error: "Too many alerts today. Try again tomorrow." }, 429);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim().slice(0, 64);
    const { count: byIp } = await db.from("rackr_sends").select("id", { count: "exact", head: true }).eq("ip", ip).gte("at", since);
    if ((byIp || 0) >= 40) return json({ ok: false, error: "Too many alerts from here today. Try again tomorrow." }, 429);
    await db.from("rackr_sends").insert({ contact: "sub:" + String(email || whatsapp || s.ntfy).slice(0, 190), ip });
    let ex = db.from("rackr_subs").select("id,token").eq("active", true).eq("from_code", String(s.from_code).toUpperCase()).eq("to_code", String(s.to_code).toUpperCase());
    ex = s.month ? ex.eq("month", s.month) : ex.is("month", null);
    ex = email ? ex.eq("email", email) : whatsapp ? ex.eq("whatsapp", whatsapp) : ex.eq("ntfy", s.ntfy);
    const { data: old } = await ex.limit(1).maybeSingle();
    const row = { source: s.source === "site" ? "site" : "ext", email, whatsapp, wa_key: s.wa_key || null, ntfy: s.ntfy || null, from_code: String(s.from_code).toUpperCase().slice(0, 8), from_name: s.from_name || null, to_code: String(s.to_code).toUpperCase().slice(0, 8), to_name: s.to_name || null, from_geo: s.from_geo || null, to_geo: s.to_geo || null, month: s.month || null, rt: !!s.rt, stay: s.stay || null, adults: s.adults || 1, cabin: s.cabin || "economy", max_price: s.max_price || null, last_price: s.price || null, currency: s.currency || "INR", market: s.market || "IN", locale: s.locale || "en-GB", install_id: s.install_id || null };
    const res = old ? await db.from("rackr_subs").update(Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== undefined))).eq("id", old.id).select("*").single() : await db.from("rackr_subs").insert(row).select("*").single();
    if (res.error) return json({ ok: false, error: res.error.message }, 400);
    const sub = res.data;
    const what = routeOf(sub);
    const now = sub.last_price ? `Now ${money(sub, sub.last_price)} per person. ` : "";
    const sent = old ? null : await deliver(sub, `Rackr alert on: ${what}`, `${now}You'll hear from Rackr when it drops${sub.max_price ? ` below ${money(sub, sub.max_price)}` : ""}.`, "https://swastikkkkk.github.io/rackr/");
    if (!old) {
      const t = `${what} · via ${sub.source === "site" ? "website" : "extension"} · ${[email && "email", whatsapp && "WhatsApp", sub.ntfy && "phone app"].filter(Boolean).join(" + ")}`;
      await Promise.all([c.owner_ntfy ? sendNtfy(c.owner_ntfy, "New Rackr subscriber", t) : null, emailReady(c) && c.owner_email && c.owner_email !== email ? sendEmail(c.owner_email, "New Rackr subscriber", t) : null]);
    }
    return json({ ok: true, token: sub.token, updated: !!old, sent, emailReady: emailReady(c) });
  }

  if (b.action === "alert") {
    if (!b.token) return json({ ok: false, error: "token" }, 400);
    const { data: sub } = await db.from("rackr_subs").select("*").eq("token", b.token).eq("active", true).maybeSingle();
    if (!sub) return json({ ok: false, error: "not found" }, 404);
    if (sub.notified_at && Date.now() - new Date(sub.notified_at).getTime() < 30 * 60e3 && !b.reminder) return json({ ok: true, skipped: "too soon" });
    const sent = await deliver(sub, String(b.title || "Rackr").slice(0, 120), String(b.message || "").slice(0, 600), b.link);
    await db.from("rackr_subs").update({ notified_at: new Date().toISOString(), ...(b.price ? { last_price: b.price } : {}) }).eq("id", sub.id);
    return json({ ok: true, sent });
  }

  // owner's browser: which website subscriptions need a check
  if (b.action === "due") {
    if (!owner) return json({ ok: false }, 403);
    const before = new Date(Date.now() - 5 * 3600e3).toISOString();
    const { data } = await db.from("rackr_subs").select("id,from_code,to_code,from_name,to_name,from_geo,to_geo,month,rt,stay,adults,cabin,max_price,last_price,currency,market,locale,checked_at").eq("active", true).eq("source", "site").or(`checked_at.is.null,checked_at.lt.${before}`).order("checked_at", { ascending: true, nullsFirst: true }).limit(30);
    return json({ ok: true, subs: data || [] });
  }
  // owner's browser: the price it found (live when possible)
  if (b.action === "report") {
    if (!owner) return json({ ok: false }, 403);
    const { data: s } = await db.from("rackr_subs").select("*").eq("id", b.id).maybeSingle();
    if (!s) return json({ ok: false }, 404);
    const upd: any = { checked_at: new Date().toISOString() };
    let notified = false;
    if (s.month && s.month < new Date().toISOString().slice(0, 7)) upd.active = false;
    else if (b.price) {
      const p = Number(b.price);
      const hit = s.max_price ? p <= s.max_price && (!s.last_price || p < s.last_price * 0.97 || !s.notified_at) : s.last_price && p < s.last_price * 0.97;
      if (!s.last_price) upd.last_price = p;
      if (hit) {
        await deliver(s, `Price drop: ${s.from_name || s.from_code} → ${s.to_name || s.to_code}`, `${money(s, p)} per person on ${b.date ? new Date(b.date).toDateString() : "your dates"}${b.live ? " (checked live just now)" : " (recent fare, tap for the live price)"}.${s.last_price ? ` Was ${money(s, s.last_price)}.` : ""}`, b.link);
        upd.last_price = p; upd.notified_at = new Date().toISOString(); notified = true;
      }
    }
    await db.from("rackr_subs").update(upd).eq("id", s.id);
    return json({ ok: true, notified });
  }
  return json({ ok: false, error: "unknown action" }, 400);
});
