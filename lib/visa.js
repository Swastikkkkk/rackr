// Visa rules for Indian passport holders + official application links (government sites only, never agents).
// "v" = verified against official/news sources in Dec 2026; others are the last known rule (Henley, Jul 2026).
// Rules change often: the UI always says to confirm on the official site before booking.
(function (root) {
  const CHECKED = "Dec 2026";
  const IATA = "https://www.iatatravelcentre.com/";
  // status: free (no visa), voa (visa on arrival), eta (online travel authorisation), evisa (apply online), visa (apply before travel)
  const D = {
    TH: { s: "free", stay: 30, v: 1, apply: [["Thai e-Visa (stays over 30 days)", "https://www.thaievisa.go.th/"]], before: [["Thailand Digital Arrival Card (TDAC), free, within 3 days before arrival", "https://tdac.immigration.go.th/", 3]], docs: ["Passport valid 6 months from arrival", "Return or onward ticket", "Hotel booking", "Proof of funds"], note: "Visa-free for tourism up to 30 days since 15 Sep 2026." },
    LK: { s: "eta", stay: 30, v: 1, apply: [["Sri Lanka ETA (free for Indians)", "https://www.eta.gov.lk/slvisa/"]], docs: ["Passport valid 6 months", "Return ticket", "Address of your stay"], note: "Tourist ETA is free for Indians since 25 May 2026, apply before you fly." },
    MY: { s: "free", stay: 30, v: 1, until: "2026-12-31", after: "evisa", apply: [["Malaysia eVISA (needed from 1 Jan 2027 unless extended)", "https://malaysiavisa.imi.gov.my/"]], before: [["Malaysia Digital Arrival Card (MDAC), free, within 3 days before arrival", "https://imigresen-online.imi.gov.my/mdac/main", 3]], docs: ["Passport valid 6 months", "Return ticket", "Hotel booking", "Proof of funds"], note: "Visa-free up to 30 days only until 31 Dec 2026. Trips from 2027 need an eVISA unless Malaysia extends it." },
    AE: { lead: 5, s: "visa", v: 1, apply: [["UAE visit visa (ICP smart services)", "https://smartservices.icp.gov.ae/"], ["Dubai GDRFA visas", "https://gdrfad.gov.ae/en"]], docs: ["Passport valid 6 months", "Passport photo", "Return ticket", "Hotel booking"], note: "Indian passport alone needs a visit visa. Visa on arrival (14 days) only if you also hold a valid US, EU, Japan, Australia, Canada, NZ, Korea or Singapore visa/residence permit (UK alone no longer counts). Airlines like Emirates and IndiGo can also arrange it." },
    VN: { lead: 7, s: "evisa", stay: 90, v: 1, apply: [["Vietnam e-Visa (official)", "https://evisa.gov.vn/"]], docs: ["Passport scan (valid 6 months)", "Passport photo", "Entry and exit airport", "Card for the US$25 fee"], note: "Apply about a week ahead. Only evisa.gov.vn and thithucdientu.gov.vn are official." },
    JP: { lead: 10, s: "visa", v: 1, apply: [["Embassy of Japan in India: visa and eVISA", "https://www.in.emb-japan.go.jp/itpr_en/Visa.html"]], docs: ["Passport", "Visa form + photo", "Flight reservation", "Day-by-day itinerary", "Bank statement (6 months)", "ITR"], note: "Apply at the Japan Visa Application Centre (VFS) for your state; tourist visas are issued as eVISA. About 5 working days." },
    ID: { s: "voa", stay: 30, v: 1, apply: [["Indonesia e-VOA (apply online, skip the queue)", "https://evisa.imigrasi.go.id/"]], before: [["All Indonesia arrival card, free, within 3 days before arrival", "https://allindonesia.imigrasi.go.id/", 3], ["Bali tourist levy (Bali only)", "https://lovebali.baliprov.go.id/"]], docs: ["Passport valid 6 months", "Return ticket", "Hotel booking"], note: "Visa on arrival or e-VOA, 30 days, extendable once." },
    SG: { lead: 7, s: "visa", v: 1, apply: [["Singapore authorised visa agents (official list)", "https://new-delhi.mfa.gov.sg/consular-services/visa-information/authorised-visa-agents"], ["ICA visa info", "https://www.ica.gov.sg/"]], before: [["SG Arrival Card, free, within 3 days before arrival", "https://eservices.ica.gov.sg/sgarrivalcard/", 3]], docs: ["Passport", "Form 14A", "Photo", "Return ticket", "Hotel booking"], note: "Apply through an authorised agent, about 3 to 5 working days." },
    MV: { s: "voa", stay: 30, v: 1, apply: [], before: [["IMUGA Traveller Declaration, free, within 96 hours before arrival", "https://imuga.immigration.gov.mv/", 4]], docs: ["Passport", "Return ticket", "Hotel or resort booking", "Proof of funds"], note: "Free 30-day visa on arrival. The IMUGA declaration is mandatory." },
    TR: { lead: 15, s: "visa", v: 1, apply: [["Turkey e-Visa (only with a valid US, UK, Schengen or Irish visa/permit)", "https://www.evisa.gov.tr/en/"], ["Turkish Embassy New Delhi", "https://newdelhi-emb.mfa.gov.tr/"]], docs: ["Passport", "Return ticket", "Hotel booking", "Travel insurance"], note: "e-Visa only if you hold a valid US/UK/Schengen/Irish visa or permit, otherwise a sticker visa." },
    PH: { s: "free", stay: 14, v: 1, apply: [], before: [["eTravel registration, free", "https://etravel.gov.ph/", 3]], docs: ["Passport valid 6 months beyond stay", "Return ticket", "Hotel booking", "Proof of funds"], note: "Visa-free 14 days for tourism (not extendable). 30 days if you hold a valid US, Japan, Australia, Canada, Schengen, Singapore or UK visa." },
    CN: { lead: 10, s: "visa", v: 1, apply: [["China visa application centre (official, online form)", "https://www.visaforchina.cn/"], ["Chinese Embassy in India", "http://in.china-embassy.gov.cn/eng/"]], docs: ["Passport", "Online form + photo", "Flight booking", "Hotel booking"], note: "Fill the form online, then submit at the visa centre for your region. Reduced fees for Indians until 31 Dec 2026." },
    NP: { s: "free", apply: [], docs: ["Passport or Voter ID"], note: "Indians need no visa. Carry a passport or Voter ID card." },
    BT: { s: "free", apply: [["Bhutan permits and SDF (official)", "https://www.bhutan.travel/"]], docs: ["Passport or Voter ID"], note: "No visa, but an entry permit at the border and a daily Sustainable Development Fee apply." },
    HK: { s: "eta", stay: 14, v: 1, lead: 2, apply: [["Pre-arrival Registration for Indians (free, online)", "https://www.immd.gov.hk/eng/services/visas/pre-arrival_registration_for_indian_nationals.html"]], docs: ["Passport valid 6 months", "Printed and signed PAR notification slip", "Return ticket"], note: "Register online before you fly (free) for a 14-day visit; print and sign the slip. Not needed if you only change planes airside." },
    MO: { s: "free", stay: 30, apply: [], docs: ["Passport"], note: "Visa-free up to 30 days." },
    QA: { s: "free", stay: 30, v: 1, apply: [["Discover Qatar hotel booking (required for visa-free entry)", "https://www.discoverqatar.qa/"], ["Qatar Ministry of Interior", "https://portal.moi.gov.qa/"]], docs: ["Passport valid 6 months", "Return ticket", "Hotel booked through Discover Qatar", "Health insurance"], note: "Visa-free up to 30 days with a return ticket and a hotel booked through Discover Qatar (other booking sites may not be accepted). Health insurance is required." },
    OM: { s: "evisa", apply: [["Royal Oman Police eVisa", "https://evisa.rop.gov.om/"]], docs: ["Passport", "Photo", "Return ticket", "Hotel booking"] },
    BH: { s: "evisa", apply: [["Bahrain eVisa", "https://www.evisa.gov.bh/"]], docs: ["Passport", "Return ticket", "Hotel booking"] },
    SA: { lead: 10, s: "visa", apply: [["Saudi visa platform (MOFA)", "https://visa.mofa.gov.sa/"]], docs: ["Passport", "Photo", "Return ticket"], note: "Tourist eVisa only if you hold a valid US, UK or Schengen visa; otherwise apply through the visa centre." },
    GE: { s: "evisa", v: 1, apply: [["Georgia e-Visa (official)", "https://www.evisa.gov.ge/"]], docs: ["Passport", "Photo", "Return ticket", "Hotel booking", "Travel insurance"], note: "No visa on arrival. Visa-free if you hold certain valid visas or residence permits (e.g. US, UK, Schengen, GCC)." },
    AZ: { s: "evisa", apply: [["Azerbaijan ASAN e-Visa (official)", "https://evisa.gov.az/en/"]], docs: ["Passport", "Return ticket"] },
    AM: { s: "evisa", apply: [["Armenia e-Visa (official)", "https://evisa.mfa.am/"]], docs: ["Passport", "Photo"] },
    UZ: { s: "evisa", apply: [["Uzbekistan e-Visa (official)", "https://e-visa.gov.uz/"]], docs: ["Passport", "Photo"] },
    KZ: { s: "free", stay: 14, v: 1, apply: [], docs: ["Passport", "Return ticket", "Hotel booking"], note: "Visa-free up to 14 days per visit, 42 days in any 180. Your hotel registers you." },
    RU: { s: "evisa", stay: 30, lead: 4, v: 1, apply: [["Russia unified e-Visa (official)", "https://evisa.kdmid.ru/"]], docs: ["Passport", "Photo", "Travel insurance"], note: "Apply 40 to 4 days before entry. No visa-free entry for Indians yet." },
    KH: { s: "voa", stay: 30, apply: [["Cambodia e-Visa (official)", "https://www.evisa.gov.kh/"]], docs: ["Passport", "Photo"] },
    LA: { s: "voa", stay: 30, apply: [["Laos e-Visa (official)", "https://laoevisa.gov.la/"]], docs: ["Passport", "Photo"] },
    MM: { s: "evisa", apply: [["Myanmar e-Visa (official)", "https://evisa.moip.gov.mm/"]], docs: ["Passport", "Photo"] },
    KR: { lead: 14, s: "visa", apply: [["Korea Visa Portal", "https://www.visa.go.kr/"]], docs: ["Passport", "Visa form + photo", "Bank statement", "ITR", "Flight and hotel bookings"] },
    TW: { lead: 7, s: "evisa", apply: [["Taiwan eVisa (BOCA)", "https://visawebapp.boca.gov.tw/"]], docs: ["Passport", "Photo", "Bank statement"] },
    KE: { s: "eta", lead: 3, v: 1, apply: [["Kenya eTA (official, apply 3+ days ahead)", "https://www.etakenya.go.ke/"]], docs: ["Passport", "Selfie photo", "Flight and hotel bookings"], note: "Apply on etakenya.go.ke at least 3 days before travel; applications through other sites are rejected." },
    MU: { s: "free", stay: 90, apply: [], docs: ["Passport", "Return ticket", "Hotel booking"], note: "Visa-free, permit given on arrival." },
    SC: { s: "eta", stay: 30, apply: [["Seychelles Travel Authorisation (official)", "https://seychelles.govtas.com/"]], docs: ["Passport", "Return ticket", "Hotel booking"] },
    EG: { lead: 7, s: "evisa", apply: [["Egypt e-Visa (official)", "https://www.visa2egypt.gov.eg/"]], docs: ["Passport", "Photo"], note: "Check e-Visa eligibility on the portal; otherwise apply at the embassy." },
    ET: { s: "evisa", apply: [["Ethiopia e-Visa (official)", "https://www.evisa.gov.et/"]], docs: ["Passport", "Photo"] },
    TZ: { s: "evisa", apply: [["Tanzania e-Visa (official)", "https://www.immigration.go.tz/"]], docs: ["Passport", "Photo", "Return ticket"] },
    RW: { s: "free", stay: 30, apply: [], docs: ["Passport"] },
    ZA: { lead: 30, s: "visa", apply: [["South Africa Home Affairs", "https://www.dha.gov.za/"]], docs: ["Passport", "Visa form", "Bank statement", "Return ticket"] },
    BD: { lead: 10, s: "visa", apply: [["Bangladesh online visa", "https://visa.gov.bd/"]], docs: ["Passport", "Photo"] },
    AU: { lead: 30, s: "visa", apply: [["Australia Visitor visa (600)", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600"]], docs: ["Passport", "Bank statement", "ITR", "Employment proof", "Itinerary"] },
    NZ: { lead: 30, s: "visa", apply: [["New Zealand Visitor Visa", "https://www.immigration.govt.nz/"]], docs: ["Passport", "Bank statement", "Itinerary"] },
    GB: { lead: 30, s: "visa", apply: [["UK Standard Visitor visa (GOV.UK)", "https://www.gov.uk/standard-visitor"]], docs: ["Passport", "Bank statement (6 months)", "ITR", "Employment proof", "Itinerary"], note: "Apply about 3 to 6 weeks ahead." },
    IE: { lead: 30, s: "visa", apply: [["Irish Immigration (official)", "https://www.irishimmigration.ie/"]], docs: ["Passport", "Bank statement", "Itinerary"] },
    US: { lead: 90, s: "visa", apply: [["US visitor visa (travel.state.gov)", "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html"]], docs: ["Passport", "DS-160", "Interview appointment", "Bank statement", "Employment proof"], note: "Interview wait times can be months, apply early." },
    CA: { lead: 45, s: "visa", apply: [["Canada visitor visa (IRCC)", "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html"]], docs: ["Passport", "Bank statement", "Employment proof", "Biometrics"] },
    FR: { s: "visa", sch: 1, apply: [["France-Visas (official)", "https://france-visas.gouv.fr/"]] },
    DE: { s: "visa", sch: 1, apply: [["German missions in India: visa", "https://india.diplo.de/"]] },
    IT: { s: "visa", sch: 1, apply: [["Italy visa (official)", "https://vistoperitalia.esteri.it/"]] },
    ES: { s: "visa", sch: 1, apply: [["Spain Ministry of Foreign Affairs", "https://www.exteriores.gob.es/"]] },
    NL: { s: "visa", sch: 1, apply: [["Netherlands Worldwide: visa", "https://www.netherlandsworldwide.nl/visa-the-netherlands"]] },
    CH: { s: "visa", sch: 1, apply: [["Switzerland SEM: entry and visa", "https://www.sem.admin.ch/"]] },
  };
  // the rest of the Schengen area
  "AT BE CZ DK EE FI GR HU IS LV LI LT LU MT NO PL PT SK SI SE HR BG RO".split(" ").forEach((cc) => (D[cc] = { s: "visa", sch: 1, apply: [] }));
  const SCH_DOCS = ["Passport", "Schengen form + photo", "Travel insurance (EUR 30,000)", "Flight reservation", "Hotel bookings", "Bank statement (3 to 6 months)", "ITR", "Employment proof"];
  const SCH_EU = ["Schengen visa rules (European Commission)", "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa_en"];
  // older broad list (no prior visa needed) for countries not detailed above
  const LIGHT = { free: "Angola,Barbados,British Virgin Islands,Cook Islands,Dominica,Fiji,Grenada,Haiti,Jamaica,Kiribati,Micronesia,Montserrat,Niue,Senegal,Saint Vincent and the Grenadines,Gambia,Trinidad and Tobago,Vanuatu",
    voa: "Burundi,Cape Verde,Comoros,Djibouti,Guinea-Bissau,Jordan,Madagascar,Marshall Islands,Mongolia,Mozambique,Palau,Samoa,Sierra Leone,Saint Lucia,Timor-Leste,Tuvalu,Zimbabwe", eta: "Saint Kitts and Nevis" };
  // rules can be updated online (docs/visa-rules.json on the Rackr site) without a new release
  let REMOTE_CHECKED = null;
  function setOverrides(j) {
    if (!j || typeof j !== "object" || !j.rules) return false;
    for (const [cc, r] of Object.entries(j.rules)) if (/^[A-Z]{2}$/.test(cc) && r && typeof r.s === "string") D[cc] = r;
    if (j.checked) REMOTE_CHECKED = j.checked;
    return true;
  }
  const W = () => root.RackrWorld || { countries: {} };
  let byName = null;
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
  const ALIAS = { uae: "AE", unitedarabemirates: "AE", usa: "US", america: "US", unitedstates: "US", uk: "GB", england: "GB", unitedkingdom: "GB", greatbritain: "GB", southkorea: "KR", korea: "KR", turkiye: "TR", turkey: "TR", russia: "RU", vietnam: "VN", vietnamsocialistrepublic: "VN", laos: "LA", czechia: "CZ", czechrepublic: "CZ", hongkong: "HK", macao: "MO", macau: "MO", taiwan: "TW", bali: "ID", gambia: "GM", thegambia: "GM" };
  function ccOf(name) {
    if (!name) return null;
    if (/^[A-Z]{2}$/.test(name)) return name;
    if (!byName) { byName = {}; for (const [cc, n] of Object.entries(W().countries)) byName[norm(n)] = cc; }
    const k = norm(name);
    return ALIAS[k] || byName[k] || null;
  }
  // airport or city code (NRT, or TYO / TYOA for all Tokyo airports), falling back to the city name
  function airportCc(code, city) {
    const L = W().list || [], c = String(code || "").toUpperCase(), n = norm(city);
    const exact = L.find((x) => x.code === c);
    if (exact) return exact.cc;
    const byCity = n && (L.find((x) => x.size === "L" && norm(x.city) === n) || L.find((x) => norm(x.city) === n) || L.find((x) => x.size === "L" && norm(x.city).startsWith(n)));
    if (byCity) return byCity.cc;
    // 4-letter city codes: CSHA -> SHA, TYOA -> TYO
    const a = c.length === 4 && (L.find((x) => x.code === c.slice(1)) || L.find((x) => x.code === c.slice(0, 3)));
    return a ? a.cc : null;
  }
  const LABEL = { free: "Visa-free", voa: "Visa on arrival", eta: "Online travel pass", evisa: "e-Visa online", visa: "Visa needed" };
  // rule for an Indian passport, on a given travel date (ISO yyyy-mm-dd), or null if unknown
  function rule(country, date) {
    const cc = ccOf(country);
    if (!cc || cc === "IN") return null;
    let r = D[cc];
    if (!r) {
      const nm = norm(W().countries[cc] || country);
      for (const [s, list] of Object.entries(LIGHT)) if (list.split(",").some((x) => norm(x) === nm)) r = { s, apply: [] };
    }
    const name = W().countries[cc] || country;
    if (!r) return { cc, name, s: "unknown", label: "Check visa rules", apply: [], before: [], docs: [], note: "Rackr doesn't have this country's rule yet. Check the official embassy site.", check: IATA };
    const LEAD = { visa: 21, evisa: 7, eta: 3 };
    const out = { cc, name, lead: r.lead || (r.sch ? 30 : LEAD[r.s]), s: r.s, stay: r.stay, verified: !!r.v, apply: (r.apply || []).slice(), before: (r.before || []).slice(), docs: (r.docs || (r.sch ? SCH_DOCS : ["Passport", "Return ticket", "Hotel booking"])).slice(), note: r.note || "", check: IATA };
    if (r.sch) { out.apply.push(SCH_EU); out.note = out.note || "Schengen visa: apply at the embassy or visa centre of the country where you spend most nights. Apply up to 6 months ahead, at least 15 days before."; }
    if (r.until && date && date > r.until) { out.s = r.after || "visa"; out.stay = undefined; out.expired = true; out.lead = LEAD[out.s]; }
    if (out.s === "free" || out.s === "voa") out.lead = 0;
    out.label = LABEL[out.s] + (out.stay && out.s !== "visa" ? `, ${out.stay} days` : "");
    out.noPrior = ["free", "voa"].includes(out.s);
    return out;
  }
  // ---- transit (layovers) for Indian passports, checked Dec 2026 ----
  const SCHENGEN = "AT BE CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT SK SI ES SE CH HR BG RO".split(" ");
  const NOATV = { FR: "since 10 Apr 2026", DE: "since 3 Jun 2026" };
  const EXEMPT_DOCS = "a valid US, UK, Canada, Australia, NZ, Japan or Schengen visa or residence permit";
  // stop: { cc, mins, changeAirport, selfTransfer, destCc }
  function transit(stop) {
    const cc = stop.cc;
    if (!cc || cc === "IN" || cc === stop.destCc) return null;
    const W0 = W().countries[cc] || cc;
    const enter = stop.changeAirport || stop.selfTransfer;
    if (enter) {
      const r = rule(cc);
      if (r && r.noPrior) return { need: false, cc, name: W0, label: `${W0}: you pass immigration`, note: `You change airports or re-check bags in ${W0}. Indians can enter visa-free/on arrival there, so it's fine.` };
      return { need: true, cc, name: W0, label: `Visa needed to change in ${W0}`, note: `This connection makes you pass immigration in ${W0} (airport change or separate tickets), so you need a ${W0} entry or transit visa.`, link: r && r.apply[0] && r.apply[0][1] };
    }
    if (cc === "GB") return { need: true, cc, name: W0, label: "UK transit visa needed", note: `Indians need a UK Direct Airside Transit Visa (DATV) to change planes in the UK, unless they hold ${EXEMPT_DOCS}.`, link: "https://www.gov.uk/transit-visa" };
    if (cc === "US") return { need: true, cc, name: W0, label: "US transit visa needed", note: "The US has no transit without visa for Indians: you need a C-1 transit or B1/B2 visa even to change planes.", link: "https://travel.state.gov/content/travel/en/us-visas/other-visa-categories/transit.html" };
    if (cc === "CA") return { need: true, cc, name: W0, label: "Canada transit visa likely", note: "Indians usually need a Canada transit visa to change planes, unless they qualify for transit without visa with a valid US visa.", link: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/transit.html" };
    if (cc === "AU") return { need: true, cc, name: W0, label: "Australia transit visa likely", note: "Indians usually need an Australia transit visa (subclass 771) to change planes. Check the transit-without-visa conditions.", link: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/transit-771" };
    if (SCHENGEN.includes(cc)) {
      if (stop.destSchengen) return null; // the Schengen visa for the trip covers it
      if (NOATV[cc]) return { need: false, cc, name: W0, label: `${W0}: no transit visa`, note: `Indians don't need an airport transit visa in ${W0} (${NOATV[cc]}) if they stay airside.` };
      return { need: true, cc, name: W0, label: `${W0}: airport transit visa likely`, note: `Indians usually need a Schengen airport transit visa (type A) to change planes in ${W0}, unless they hold ${EXEMPT_DOCS}. France and Germany dropped this rule in 2026; ${W0} hasn't.`, link: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa_en" };
    }
    if (cc === "CN") return stop.mins > 24 * 60 ? { need: true, cc, name: W0, label: "China visa for over 24h", note: "Indians can only transit China visa-free for 24 hours in the airport; India isn't on the 240-hour list." } : { need: false, cc, name: W0, label: "China: 24h transit ok", note: "Indians can transit China airside for up to 24 hours without a visa." };
    return { need: false, cc, name: W0, label: `${W0}: airside transit ok`, note: `Changing planes airside in ${W0} usually needs no visa for Indians. Stay in the transit area.` };
  }
  root.RackrVisa = { setOverrides, data: () => D, get checked() { return REMOTE_CHECKED || CHECKED; }, rule, ccOf, airportCc, transit, SCHENGEN, LABEL, CHECKED, IATA };
})(typeof self !== "undefined" ? self : globalThis);
