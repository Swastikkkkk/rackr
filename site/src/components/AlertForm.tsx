import { useEffect, useMemo, useState } from "react";
import { LuBellRing, LuCheck } from "react-icons/lu";

// Fare alerts without the extension: pick a route and month, get told by email or WhatsApp when it drops.
const API = "https://oceaylrebzflgyxfjqfb.supabase.co/functions/v1/rackr-notify";
type Ap = [string, string, string, string];
// names people type that differ from the airport data
const ALIAS: Record<string, string> = { bangalore: "BLR", bengaluru: "BLR", bombay: "BOM", mumbai: "BOM", calcutta: "CCU", kolkata: "CCU", madras: "MAA", chennai: "MAA", delhi: "DEL", "new delhi": "DEL", noida: "DEL", gurgaon: "DEL", gurugram: "DEL", trivandrum: "TRV", cochin: "COK", kochi: "COK", goa: "GOI", mopa: "GOX", pune: "PNQ", poona: "PNQ", hyderabad: "HYD", "new york": "JFK", nyc: "JFK", london: "LHR", paris: "CDG", tokyo: "NRT", dubai: "DXB", bali: "DPS", "kuala lumpur": "KUL", bangkok: "BKK", singapore: "SIN" };

function useAirports() {
  const [list, setList] = useState<Ap[]>([]);
  useEffect(() => { fetch("/rackr/airports.json").then((r) => r.json()).then(setList).catch(() => {}); }, []);
  return list;
}
function PlaceInput({ label, value, onPick, list }: { label: string; value: Ap | null; onPick: (a: Ap | null) => void; list: Ap[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const alias = Object.entries(ALIAS).filter(([k]) => k.startsWith(s)).map(([, v]) => v);
    const score = (a: Ap) => (alias.includes(a[0]) ? -1 : a[0].toLowerCase() === s ? 0 : a[1].toLowerCase().startsWith(s) ? 1 : a[2].toLowerCase().startsWith(s) ? 3 : 2) * 10 + (a[2] === "India" ? 0 : 3) + (a[3] === "L" ? 0 : a[3] === "M" ? 1 : 2);
    return list.filter((a) => alias.includes(a[0]) || a[0].toLowerCase() === s || a[1].toLowerCase().includes(s) || a[2].toLowerCase().startsWith(s)).sort((a, b) => score(a) - score(b)).slice(0, 7);
  }, [q, list]);
  return (
    <label className="relative flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">
      {label}
      <input
        value={value ? `${value[1]} (${value[0]})` : q}
        onChange={(e) => { onPick(null); setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="City or airport"
        className="h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-[15px] text-white outline-none placeholder:text-neutral-600 focus:border-white/30"
      />
      {open && hits.length > 0 && (
        <div className="absolute top-full z-20 mt-1 w-full overflow-hidden rounded-xl border border-white/10 bg-neutral-950 shadow-2xl">
          {hits.map((a) => (
            <button type="button" key={a[0]} onMouseDown={() => { onPick(a); setQ(""); setOpen(false); }} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px] text-white hover:bg-white/[0.06]">
              <span>{a[1]}<span className="ml-2 text-neutral-500">{a[2]}</span></span><span className="font-semibold text-neutral-400">{a[0]}</span>
            </button>
          ))}
        </div>
      )}
    </label>
  );
}

export default function AlertForm() {
  const list = useAirports();
  const [from, setFrom] = useState<Ap | null>(null);
  const [to, setTo] = useState<Ap | null>(null);
  const next = new Date(); next.setMonth(next.getMonth() + 1);
  const [month, setMonth] = useState(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
  const [max, setMax] = useState("");
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("");
  const [waKey, setWaKey] = useState("");
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; msg?: string }>({});
  const field = "h-12 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-[15px] text-white outline-none placeholder:text-neutral-600 focus:border-white/30";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setState({ msg: "Pick both airports from the list." });
    if (!email && !(wa && waKey)) return setState({ msg: "Add an email, or a WhatsApp number with its CallMeBot key." });
    setState({ busy: true });
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "subscribe", sub: { source: "site", email: email || null, whatsapp: wa || null, wa_key: waKey || null, from_code: from[0], from_name: from[1], to_code: to[0], to_name: to[1], month, max_price: max ? Number(max) : null, currency: "INR", market: "IN", locale: "en-GB" } }) });
      const j = await r.json();
      if (!j.ok) return setState({ msg: j.error || "Couldn't save that. Try again." });
      const via = [email && (j.emailReady ? "email" : null), wa && "WhatsApp"].filter(Boolean).join(" and ");
      setState({ ok: true, msg: `Done. Rackr is watching ${from[1]} → ${to[1]} for ${new Date(month + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" })}${via ? ` and will message you on ${via}` : ""}.${email && !j.emailReady ? " Email delivery is being connected; your address is saved." : ""}` });
    } catch { setState({ msg: "Couldn't reach Rackr. Try again in a minute." }); }
  };

  return (
    <form onSubmit={submit} className="reveal mx-auto grid max-w-3xl gap-4 rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <PlaceInput label="From" value={from} onPick={setFrom} list={list} />
        <PlaceInput label="To" value={to} onPick={setTo} list={list} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">Month<input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={field + " [color-scheme:dark]"} /></label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">Tell me when it's under (₹, optional)<input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 12000" className={field} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} /></label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">WhatsApp<input type="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="+91 98765 43210" className={field} /></label>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-neutral-400">WhatsApp key<input value={waKey} onChange={(e) => setWaKey(e.target.value)} placeholder="from CallMeBot" className={field} /></label>
      </div>
      <p className="text-[12.5px] leading-relaxed text-neutral-500">For WhatsApp: send "I allow callmebot to send me messages" to the number on <a className="text-neutral-300 underline" target="_blank" rel="noreferrer" href="https://www.callmebot.com/blog/free-api-whatsapp-messages/">CallMeBot</a> once and paste the key. Every message has a one-tap unsubscribe link.</p>
      <button disabled={state.busy} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-60">
        {state.ok ? <LuCheck className="size-4" /> : <LuBellRing className="size-4" />}{state.busy ? "Saving…" : state.ok ? "Alert set" : "Alert me when it drops"}
      </button>
      {state.msg && <p className={`text-[14px] ${state.ok ? "text-emerald-400" : "text-neutral-300"}`}>{state.msg}</p>}
    </form>
  );
}
