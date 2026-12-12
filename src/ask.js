// Rackr Ask: turns a typed or spoken prompt into an intent. Pure, no DOM.
(function (root) {
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const monthIdx = (w) => MONTHS.indexOf(String(w).toLowerCase().slice(0, 3));
  const NUM = (s) => Number(String(s).replace(/[,\s]/g, "").replace(/k$/i, "000"));

  function clean(p) {
    return " " + String(p || "").toLowerCase()
      .replace(/[“”"']/g, "")
      .replace(/₹|\brs\.?(?=\s?\d)|\binr\b/g, " rs ")
      .replace(/\s+/g, " ").trim() + " ";
  }

  // ---------- flights ----------
  function parseFlight(prompt, now = new Date()) {
    // typos: "delhi o china", "delhi 2 goa", "delhi too goa" mean "to"
    const t = clean(prompt).replace(/ (?:o|2|too|t0) (?!(?:days?|nights?|weeks?|months?|adults?|people|persons?|pax|din|raat|hafte?|log)\b)(?=[a-z])/g, " to ").replace(/\b(?:all |every |any )?(?:the )?airports?\b/g, " ").replace(/\s+/g, " ");
    const out = { kind: "flight", from: "", to: "", months: [], directOnly: /\b(direct|non ?stop|nonstop)\b/.test(t), weekends: /\bweekends?\b/.test(t), maxPrice: null, top: 15 };

    // route: understands "from X to Y", "X to Y", "to Y from X", "Y from X", "X se Y", "Y jaana hai X se", "X -> Y", "X Y"
    const r = parseRoute(t);
    out.from = r.from; out.to = r.to; out.fixes = r.fixes;

    // dates
    const y = now.getFullYear(), mo = now.getMonth();
    const span = (start, n) => Array.from({ length: n }, (_, i) => { const d = new Date(start.getFullYear(), start.getMonth() + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
    const nextN = t.match(/next (\d{1,2}) months?/);
    const between = t.match(/between ([a-z]+) and ([a-z]+)/) || t.match(/from ([a-z]+) (?:to|till|until) ([a-z]+)\b/);
    const single = t.match(/\b(?:in|during|for|month of) ([a-z]+)\b/);
    if (nextN) out.months = span(new Date(y, mo, 1), Math.min(12, +nextN[1]));
    else if (between && monthIdx(between[1]) > -1 && monthIdx(between[2]) > -1) {
      const a = monthIdx(between[1]), b = monthIdx(between[2]);
      const start = new Date(a < mo ? y + 1 : y, a, 1);
      out.months = span(start, ((b - a + 12) % 12) + 1);
      out.monthSet = true;
    } else if (single && monthIdx(single[1]) > -1) {
      const a = monthIdx(single[1]);
      out.months = span(new Date(a < mo ? y + 1 : y, a, 1), 1);
      out.monthSet = true;
    } else if (/next month/.test(t)) { out.months = span(new Date(y, mo + 1, 1), 1); out.monthSet = true; }
    else if (/this month/.test(t)) { out.months = span(new Date(y, mo, 1), 1); out.monthSet = true; }
    else out.months = span(new Date(y, mo, 1), 12); // default: the whole year ahead

    // no destination, or "anywhere": explore the cheapest destinations instead of one route
    if (/^(anywhere|everywhere|any ?where|any ?place|kahin bhi|kahi bhi|kahin|somewhere)$/.test(out.to)) out.to = "";
    out.explore = !out.to || /\b(anywhere|everywhere|any ?where|kahin bhi|kahi bhi|on this (site|website)|any destination|cheapest destinations?)\b/.test(t);
    out.visaFree = /\b(visa[- ]?free|no visa|without (a )?visa|bina visa|visa on arrival|easy visa|no prior visa)\b/.test(t);
    out.scope = /\b(outside (india|the country|my country)|international|abroad|foreign|overseas|videsh|bahar)\b/.test(t) ? "intl" : /\b(inside india|within india|in india|domestic|desh me|india me|india mein)\b/.test(t) ? "domestic" : "both";
    // "delhi to india" / "anywhere in india" from an Indian city means domestic explore; "usa to india" keeps India as the destination
    const indianFrom = !out.from || IN_CITIES.has(out.from) || (REGIONS[out.from] || []).some((c) => GEO[c]);
    if (/^(outside|inside|within)\b/.test(out.to) || /^(international|abroad|domestic)$/.test(out.to) || (out.to === "india" && indianFrom)) out.to = "";
    out.explore = out.explore || !out.to;
    out.saidAnywhere = /\b(anywhere|everywhere|any ?where|kahin|any destination|cheapest destinations?|abroad|international|overseas|videsh|foreign|domestic|within india|inside india)\b/.test(t);
    const fromOnly = t.match(/\bfrom ([a-z .]+?)(?= in | on | for | under | cheapest | sabse | this | next |,|\.| $)/);
    if (!out.from && fromOnly) out.from = fromOnly[1].trim();
    out.from = out.from.replace(/\b(anywhere|everywhere|any ?where|any ?place|kahin bhi|kahi bhi|somewhere|cheapest|flights?|airport|on this (site|website)|this website|website)\b/g, " ").replace(/\s+/g, " ").trim();
    // exact dates: "jan 22 or jan 23 2027", "22nd jan", "20 to 25 jan", "22/01/2027"
    const dates = parseDates(t, now);
    if (dates.length) {
      out.dates = dates.map((d) => d.toDateString());
      const ms = [...new Set(dates.map((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`))];
      out.months = ms;
    }
    const price = t.match(/(?:under|below|less than|within|max|upto|up to) (?:rs )?([\d,]+k?)/);
    if (price) out.maxPrice = NUM(price[1]);
    out.roundTrip = /\b(to and fro|and back|return|round ?trip|both ways|aana jaana|aana-jaana|up and down|back and forth|two ways?)\b/.test(t);
    const W = { a: 1, one: 1, two: 2, three: 3 };
    const stay = t.match(/(\d{1,2})\s*(?:days?|nights?|din|raat)\b/), wk = t.match(/\b(a|one|two|three|\d) (?:weeks?|hafte?)\b/);
    out.stay = stay ? Math.max(1, Math.min(30, +stay[1])) : wk ? Math.min(30, 7 * (W[wk[1]] || +wk[1])) : 7;
    out.stayGiven = !!(stay || wk);
    // passengers and cabin
    const NW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, a: 1, an: 1, ek: 1, do: 2, teen: 3, char: 4 };
    const nn = (x) => NW[x] || +x;
    const ad = t.match(/\b(\d|one|two|three|four|five|six|ek|do|teen|char) (?:adults?|people|persons?|pax|travell?ers?|log|passengers?)\b/) || t.match(/\bfor (\d|two|three|four|five|six) (?:of us)?\b(?! ?(?:days?|nights?|weeks?|k\b))/);
    const ch = t.match(/\b(\d|one|two|three|four|a|an|ek|do) (?:kids?|child(?:ren)?|bachch?[ea]s?)\b/);
    const inf = t.match(/\b(\d|one|two|a|an|ek) (?:infants?|babies|baby|toddlers?)\b/);
    out.adults = ad ? Math.max(1, Math.min(9, nn(ad[1]))) : 1;
    out.children = ch ? Math.min(8, nn(ch[1])) : 0;
    out.infants = inf ? Math.min(4, nn(inf[1])) : 0;
    out.paxGiven = !!(ad || ch || inf);
    if (/\b(?:couple|me and my (?:wife|husband|partner|gf|bf|girlfriend|boyfriend)|with my (?:wife|husband|partner|gf|bf|girlfriend|boyfriend))\b/.test(t) && !ad) { out.adults = 2; out.paxGiven = true; }
    out.cabin = /\bpremium economy\b/.test(t) ? "premiumeconomy" : /\bbusiness\b/.test(t) ? "business" : /\bfirst class\b/.test(t) ? "first" : "economy";
    out.cabinGiven = out.cabin !== "economy" || /\beconomy\b/.test(t);
    // "weekend trip", or a return trip that just says "weekend"
    if (/\bweekend (?:trip|getaway|break|plan)s?\b|\bweekend pe\b/.test(t) || (out.roundTrip && /\bweekend\b/.test(t))) { out.roundTrip = true; out.weekends = true; if (!out.stayGiven) { out.stay = 2; out.stayGiven = true; } }
    const top = t.match(/\btop (\d{1,2})\b/);
    if (top) out.top = +top[1];
    return out;
  }

  // ---------- understanding where from / where to ----------
  // words that are never part of a place name
  const NOISE = new Set("i im i'm we want wanna need to go going travel travelling traveling fly flying flights flight ticket tickets airfare fare fares plane book booking find search show me get give list cheapest cheap cheaper lowest low best budget sasta sasti sabse saste wala wali the a an please pls plz what whats what's is are can you tell way ways option options deal deals for my trip one way oneway round return airport airports all any every some hai ha hain jana jaana jaane jaani karna krna chahiye chahta chahti mujhe muje humko hume ke ki ka ko le lena dikhao batao bata kitna kitne mein me main hoon and also ever in at of on by or".split(" "));
  const CITY_NAMES = ["delhi","new delhi","dilli","noida","ghaziabad","gurgaon","gurugram","mumbai","bombay","navi mumbai","bengaluru","bangalore","chennai","madras","kolkata","calcutta","hyderabad","goa","mopa","pune","ahmedabad","jaipur","kochi","cochin","trivandrum","thiruvananthapuram","lucknow","patna","guwahati","chandigarh","srinagar","leh","ladakh","varanasi","banaras","amritsar","bhubaneswar","bagdogra","siliguri","udaipur","indore","nagpur","vizag","visakhapatnam","coimbatore","mangalore","mangaluru","dehradun","port blair","andaman","raipur","bhopal","dubai","abu dhabi","sharjah","doha","singapore","bangkok","kuala lumpur","bali","denpasar","colombo","kathmandu","maldives","male","phuket","london","new york","nyc","paris","tokyo","osaka","san francisco","toronto","vancouver","sydney","melbourne","istanbul","frankfurt","munich","zurich","amsterdam","rome","milan","madrid","barcelona","hong kong","shanghai","beijing","guangzhou","shenzhen","chengdu","seoul","hanoi","ho chi minh city","da nang","manila","jakarta","riyadh","jeddah","muscat","bahrain","kuwait","cairo","nairobi","johannesburg","los angeles","chicago","boston","seattle","dallas","houston","washington","auckland","tbilisi","baku","almaty","tashkent","moscow"];
  const IN_CITIES = new Set(CITY_NAMES.slice(0, CITY_NAMES.indexOf("dubai")));
  let KNOWN = null;
  const known = () => KNOWN || (KNOWN = [...new Set([...CITY_NAMES, ...Object.keys(REGIONS), ...Object.keys(COUNTRIES), ...Object.keys(GROUPS), ...AIRPORTS_IN.map((a) => a.city.toLowerCase())])].filter((k) => k.length > 2).sort((a, b) => b.length - a.length));
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  // "chaina" -> china, "banglore" -> bangalore, "dubaii" -> dubai; IATA codes and unknown names pass through
  function fix(place) {
    const p = String(place || "").trim();
    if (!p || /^[a-z]{3}$/.test(p) || known().includes(p)) return p;
    let best = null, bd = 9;
    for (const k of known()) { const d = lev(p, k); const lim = p.length >= 7 ? 2 : p.length >= 4 ? 1 : 0; if (d <= lim && d < bd) { best = k; bd = d; } }
    return best || p;
  }
  const clip = (s) => {
    const w = String(s || "").replace(/[^a-z&. ]/g, " ").split(/\s+/).filter(Boolean);
    while (w.length && NOISE.has(w[0])) w.shift();
    while (w.length && NOISE.has(w[w.length - 1])) w.pop();
    return w.filter((x, i) => !(NOISE.has(x) && (i === 0 || i === w.length - 1))).join(" ").trim();
  };
  // keep only the part that looks like a place: drop leading/trailing chatter like "i want to go"
  const tail = (s) => { s = clip(s); const k = known().find((n) => s === n || s.endsWith(" " + n)); return k && s !== k && s.split(" ").length > k.split(" ").length + 1 ? k : s; };
  const head = (s) => { s = clip(s); const k = known().find((n) => s === n || s.startsWith(n + " ")); return k && s !== k && s.split(" ").length > k.split(" ").length + 1 ? k : s; };
  function parseRoute(t0) {
    // cut dates, prices and trip words so they never stick to a place name
    const MON = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
    const DAY = "\\d{1,2}(?:st|nd|rd|th)?";
    let t = (" " + t0 + " ")
      .replace(/\s*(?:->|→|=>|➡️?|⟶|—|–)\s*/g, " to ")
      // dates: "22 or 23 jan", "5th march", "jan 22", "between feb and april", "in jan", "next month", "kal"
      .replace(new RegExp(`\\b(?:on |for |by )?${DAY}(?:\\s*(?:,|or|and|&|to|till|-)\\s*${DAY})*\\s+(?:of\\s+)?${MON}(?:,?\\s*\\d{4})?\\b`, "g"), " ")
      .replace(new RegExp(`\\b(?:on |for |by )?${MON}\\s+${DAY}(?:\\s*(?:,|or|and|&|to|till|-)\\s*${DAY})*(?:,?\\s*\\d{4})?\\b`, "g"), " ")
      .replace(new RegExp(`\\b(?:between|from) ${MON} (?:and|to|till|until) ${MON}\\b`, "g"), " ")
      .replace(new RegExp(`\\b(?:in|during|for|on|by|before|after|around|till|until)? ?(?:the )?(?:month of )?${MON}\\b`, "g"), " ")
      .replace(/\b(?:next|this|coming) (?:week|month|year|weekend)\b|\b(?:next|within) \d{1,2} (?:months?|weeks?|days?)\b/g, " ")
      .replace(/\b(?:today|tomorrow|day after tomorrow|tonight|kal|aaj|parso|parson)\b/g, " ")
      .replace(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g, " ")
      .replace(/\b(?:under|below|less than|within|max|upto|up to|budget|cheaper than) (?:rs )?[\d,]+k?\b/g, " ")
      .replace(/\b(?:and back|to and fro|both ways|round ?trip|return(?: trip)?|aana jaana|up and down|back and forth)\b/g, " ")
      .replace(/\b(?:for )?(?:a|one|two|three|\d{1,2}) (?:days?|nights?|weeks?|din|raat|hafte?)\b/g, " ")
      .replace(/\b(?:direct|non ?stop|nonstop|weekends?|top \d{1,2})\b/g, " ")
      // passengers and cabin
      .replace(/\b(?:for )?(?:\d|one|two|three|four|five|six|a|an|ek|do|teen|char) (?:adults?|people|persons?|pax|travell?ers?|log|passengers?|kids?|child(?:ren)?|bachch?[ea]s?|infants?|bab(?:y|ies)|toddlers?)\b/g, " ")
      .replace(/\b(?:with|and) (?:my )?(?:wife|husband|partner|gf|bf|girlfriend|boyfriend|family|friends?|parents|kids?)\b|\b(?:me and my \w+|couple|of us)\b/g, " ")
      .replace(/\b(?:in )?(?:premium economy|economy|business|first)(?: class)?\b/g, " ")
      .replace(/\b(?:trip|getaway|break|plan|pe)\b/g, " ")
      // "anywhere", "abroad", "visa free countries": not places, handled as explore/scope/visa
      .replace(/\b(?:anywhere|everywhere|any ?where|any ?place|kahin bhi|kahi bhi|kahin|somewhere|any destination|abroad|overseas|international|foreign|videsh|outside (?:india|the country|my country)|domestic|inside india|within india|visa[- ]?free|no visa|without (?:a )?visa|visa on arrival|countries|country|destinations?|places?|on this (?:site|website))\b/g, " ")
      .replace(/\s+/g, " ");
    let m, from = "", to = "";
    if ((m = t.match(/\bfrom (.+?) to (.+?)$/)) && clip(m[2])) { from = head(m[1]); to = head(m[2]); }
    else if ((m = t.match(/^\s*(?:.*\s)?from (.+?)\s*$/)) && !/ to /.test(m[1]) && !t.slice(0, t.lastIndexOf(" from ")).replace(/\s/g, "")) { from = head(m[1]); }
    else if ((m = t.match(/^(.+?) to\s*$/)) || (m = t.match(/^\s*(.+?) from\s*$/))) { from = tail(m[1]); }
    else if ((m = t.match(/\bfrom (.+?)\s*$/)) && !clip(t.slice(0, t.indexOf(" from "))) ) { from = head(m[1]); }
    else if ((m = t.match(/\bto (.+?) from (.+?)$/))) { to = tail(m[1]); from = head(m[2]); }
    else if ((m = t.match(/^(.+?) from (.+?)$/)) && !/ to /.test(m[1])) { to = tail(m[1]); from = head(m[2]); }
    else if ((m = t.match(/^(.+?) se\s*$/)) || (m = t.match(/^(.+?) se (.+?)$/))) {
      m[2] = m[2] || "";
      const a = clip(m[1]), b = clip(m[2]);
      // "china jana hai india se": se at the very end means the second-to-last place is the origin
      if (!b) { const parts = a.split(" "); const k = known().filter((n) => a.includes(n)); if (k.length >= 2) { const pos = k.map((n) => [n, a.lastIndexOf(n)]).sort((x, y) => x[1] - y[1]); to = pos[0][0]; from = pos[pos.length - 1][0]; } else from = parts.pop() || ""; }
      else { from = tail(a); to = head(b); }
    }
    else if ((m = t.match(/^(.+) to (.+?)$/))) { from = tail(m[1]); to = head(m[2]); }
    else if ((m = t.match(/\bto (.+?)$/))) { to = head(m[1]); }
    if (!from && !to) {
      // no connector at all: "flight chennai singapore" -> first known place is from, second is to
      const c = clip(t);
      const hits = [];
      let rest = " " + c + " ";
      for (const k of known()) { const i = rest.indexOf(" " + k + " "); if (i > -1) { hits.push([k, i]); rest = rest.slice(0, i) + " " + "#".repeat(k.length) + " " + rest.slice(i + k.length + 2); } }
      hits.sort((a, b) => a[1] - b[1]);
      if (hits.length >= 2) { from = hits[0][0]; to = hits[1][0]; }
      else if (hits.length === 1) to = hits[0][0];
    }
    const rf = clip(from), rt = clip(to), ff = fix(rf), ft = fix(rt);
    return { from: ff, to: ft, fixes: [[rf, ff], [rt, ft]].filter(([a, b]) => a && a !== b) };
  }

  function parseDates(t, now) {
    const found = [];
    const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    if (/\b(today|aaj|tonight)\b/.test(t)) found.push(day(0));
    if (/\bday after tomorrow\b|\bparso[n]?\b/.test(t)) found.push(day(2));
    else if (/\b(tomorrow|kal)\b/.test(t)) found.push(day(1));
    const wk = t.match(/\b(this|next|coming) weekend\b/);
    if (wk) { const toSat = (6 - now.getDay() + 7) % 7 || 7; const sat = toSat + (wk[1] === "next" && toSat < 7 ? 7 : 0); found.push(day(sat - (now.getDay() === 6 && wk[1] === "this" ? 7 : 0)), day(sat + 1 - (now.getDay() === 6 && wk[1] === "this" ? 7 : 0))); }
    const yearOf = (y, m, d) => { if (y) return +(y.length === 2 ? "20" + y : y); const cand = new Date(now.getFullYear(), m, d); return cand < new Date(now.getFullYear(), now.getMonth(), now.getDate()) ? now.getFullYear() + 1 : now.getFullYear(); };
    const M = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
    const D = "(\\d{1,2})(?:st|nd|rd|th)?";
    const Y = "(?:,?\\s*(\\d{4}))?";
    // month day [, day | or day | to day] [year]
    for (const m of t.matchAll(new RegExp(`\\b${M}\\s+${D}((?:\\s*(?:,|or|and|&|/)\\s*${D.replace("(\\d", "(?:\\d")})*)(?:\\s*(?:to|till|until|-)\\s*${D})?${Y}`, "g"))) {
      const mi = monthIdx(m[1]);
      const days = [+m[2], ...(m[3].match(/\d{1,2}/g) || []).map(Number)];
      const y = m[5];
      if (m[4]) { const a = +m[2], b = +m[4]; for (let d = a; d <= b && d - a < 62; d++) days.push(d); }
      for (const d of days) if (d >= 1 && d <= 31) found.push(new Date(yearOf(y, mi, d), mi, d));
    }
    // day month [year], incl. "22 or 23 jan", "20 to 25 jan"
    for (const m of t.matchAll(new RegExp(`\\b${D}((?:\\s*(?:,|or|and|&)\\s*\\d{1,2}(?:st|nd|rd|th)?)*)(?:\\s*(?:to|till|until|-)\\s*${D})?\\s+(?:of\\s+)?${M}${Y}`, "g"))) {
      const mi = monthIdx(m[4]);
      const days = [+m[1], ...(m[2].match(/\d{1,2}/g) || []).map(Number)];
      if (m[3]) { const a = +m[1], b = +m[3]; for (let d = a; d <= b && d - a < 62; d++) days.push(d); }
      for (const d of days) if (d >= 1 && d <= 31) found.push(new Date(yearOf(m[5], mi, d), mi, d));
    }
    // dd/mm/yyyy
    for (const m of t.matchAll(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/g)) found.push(new Date(+(m[3].length === 2 ? "20" + m[3] : m[3]), +m[2] - 1, +m[1]));
    const uniq = [...new Map(found.filter((d) => !isNaN(d)).map((d) => [d.toDateString(), d])).values()].sort((a, b) => a - b);
    return uniq;
  }

  // every Indian airport on Skyscanner (code|Skyscanner geo id|city|state), checked Dec 2026
  const AIRPORTS_IN = "ATQ|128668466|Amritsar|Punjab;DXN|224921887|Jewar|Uttar Pradesh;HDO|218378575|Ghaziabad|Delhi NCR;DEL|95673498|New Delhi|Delhi NCR;IXC|128667255|Chandigarh|Chandigarh;LUH|128668809|Ludhiana|Punjab;AIP|179044476|Adampur|Punjab;BUP|129052931|Bhatinda|Punjab;BKB|129052378|Bikaner|Rajasthan;UDR|128669090|Udaipur|Rajasthan;JAI|128668565|Jaipur|Rajasthan;JDH|95673564|Jodhpur|Rajasthan;KQH|199775239|Kishangarh|Rajasthan;AYJ|217097907|Ayodhya|Uttar Pradesh;LKO|128668794|Lucknow|Uttar Pradesh;GOP|128668606|Gorakhpur|Uttar Pradesh;VNS|128667716|Varanasi|Uttar Pradesh;JSA|129052659|Jaisalmer|Rajasthan;SXR|128669036|Srinagar|Jammu and Kashmir;IXD|128668696|Prayagraj|Uttar Pradesh;HJR|128668077|Khajuraho|Madhya Pradesh;KNU|128667123|Kanpur|Uttar Pradesh;AGR|95673463|Agra|Uttar Pradesh;BEK|129053208|Bareilly|Uttar Pradesh;IXJ|128667811|Jammu|Jammu and Kashmir;PGH|129053643|Pantnagar|Uttarakhand;DHM|128667285|Dharamsala|Himachal Pradesh;IXL|128668380|Leh|Jammu and Kashmir;DED|128667301|Dehradun|Uttarakhand;IDR|128667504|Indore|Madhya Pradesh;BHO|128668037|Bhopal|Madhya Pradesh;GWL|128668080|Gwalior|Madhya Pradesh;JLR|95673527|Jabalpur|Madhya Pradesh;DBR|204481439|Darbhanga|Bihar;REW|129052073|Rewa|Madhya Pradesh;PAT|95673441|Patna|Bihar;GAY|128668085|Gaya|Bihar;IXR|128668698|Ranchi|Jharkhand;DGH|212676647|Deoghar|Jharkhand;BBI|128668039|Bhubaneswar|Odisha;VGA|128667161|Vijayawada|Andhra Pradesh;AJL|128668124|Aizawl|Mizoram;IXB|128667135|Bagdogra|West Bengal;CCU|128668366|Kolkata|West Bengal;JRG|200548629|Jharsuguda|Odisha;IMF|128668653|Imphal|Manipur;IXS|128668067|Silchar|Assam;GAU|95673570|Guwahati|Assam;DIB|128668406|Dibrugarh|Assam;IXA|128667930|Agartala|Tripura;JRH|128668710|Jorhat|Assam;DMU|128668337|Dimapur|Nagaland;SHL|128667863|Shillong|Meghalaya;HGI|213308446|Itanagar|Arunachal Pradesh;IXI|129053396|North Lakhimpur|Assam;TEI|129053909|Tezu|Arunachal Pradesh;MYQ|128668863|Mysore|Karnataka;IXZ|104120253|Port Blair|Andaman and Nicobar Islands;BLR|95673351|Bengaluru|Karnataka;HBX|95673587|Hubli|Karnataka;IXG|128668697|Belgaum|Karnataka;TRZ|95673567|Tiruchirapalli|Tamil Nadu;GOX|213260973|Goa Mopa|Goa;IXE|128668563|Mangalore|Karnataka;CJB|95673549|Coimbatore|Tamil Nadu;MAA|95673361|Chennai|Tamil Nadu;GOI|95790306|Goa|Goa;SXV|129057622|Salem|Tamil Nadu;TCR|128667732|Tuticorin|Tamil Nadu;IXM|95673566|Madurai|Tamil Nadu;COK|95673550|Kochi|Kerala;CCJ|128668365|Kozhikode|Kerala;CNN|192465714|Kannur|Kerala;VTZ|128668501|Visakhapatnam|Andhra Pradesh;RJA|128667748|Rajahmundry|Andhra Pradesh;HYD|128668073|Hyderabad|Telangana;TRV|128669077|Thiruvananthapuram|Kerala;TIR|128667643|Tirupati|Andhra Pradesh;KJB|205048018|Kurnool|Andhra Pradesh;BOM|95673320|Mumbai|Maharashtra;PNY|128668942|Puducherry|Puducherry;NMI|224920420|Navi Mumbai|Maharashtra;PNQ|128668941|Pune|Maharashtra;NAG|128668867|Nagpur|Maharashtra;NDC|129055570|Nanded|Maharashtra;JLG|178865362|Jalgaon|Maharashtra;ISK|129055659|Nashik|Maharashtra;SAG|160108711|Shirdi|Maharashtra;KLH|129054051|Kolhapur|Maharashtra;GDB|217078684|Gondia|Maharashtra;AMD|95673366|Ahmedabad|Gujarat;BDQ|95673367|Vadodara|Gujarat;STV|128667060|Surat|Gujarat;BHU|128668115|Bhavnagar|Gujarat;IXY|129054074|Kandla|Gujarat;JGA|128668703|Jamnagar|Gujarat;BHJ|128668302|Bhuj|Gujarat;DIU|128667519|Diu|Diu;CDP|129055488|Kadapa|Andhra Pradesh;HSR|216733797|Rajkot|Gujarat;RPR|128667460|Raipur|Chhattisgarh;JGB|129055190|Jagdalpur|Chhattisgarh;GBI|205048019|Kalaburagi|Karnataka;SDW|205655073|Sindhudurg|Maharashtra;PXN|224828184|Purnia|Bihar;RRK|129057655|Rourkela|Odisha;IXT|129054555|Pasighat|Arunachal Pradesh;VDY|129052492|Vidyanagar|Karnataka;IXX|216215291|Bidar|Karnataka;RDP|137541957|Durgapur|West Bengal;RQY|216766168|Shivamogga|Karnataka;PYB|129052592|Jeypore|Odisha;RUP|128668966|Rupsi|Assam;UKE|217946656|Utkela|Odisha;AGX|128668471|Agatti|Lakshadweep;AHA|222500228|Ambikapur|Chhattisgarh;IXW|129057769|Jamshedpur|Jharkhand;HWR|226198595|Halwara|Punjab;IXU|128668699|Aurangabad|Maharashtra".split(";").map((x) => { const [code, geo, city, state] = x.split("|"); return { code, geo, city, state }; });
  const GEO = Object.fromEntries(AIRPORTS_IN.map((a) => [a.code, a.geo]));
  const ZONES = {
    "north india": ["Delhi NCR", "Punjab", "Haryana", "Chandigarh", "Rajasthan", "Uttar Pradesh", "Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir"],
    "south india": ["Karnataka", "Tamil Nadu", "Kerala", "Andhra Pradesh", "Telangana", "Puducherry", "Andaman and Nicobar Islands", "Lakshadweep"],
    "west india": ["Maharashtra", "Gujarat", "Goa", "Diu"],
    "east india": ["Bihar", "Jharkhand", "Odisha", "West Bengal"],
    "northeast india": ["Assam", "Mizoram", "Manipur", "Tripura", "Nagaland", "Meghalaya", "Arunachal Pradesh", "Sikkim"],
    "central india": ["Madhya Pradesh", "Chhattisgarh"],
  };
  const inStates = (states) => AIRPORTS_IN.filter((a) => states.includes(a.state)).map((a) => a.code);
  // regions people say instead of an airport: every airport in them, small ones included
  const REGIONS = {

  };
  // groups of countries people fly to: searched country by country with Skyscanner's "everywhere" view
  const GROUPS = {
    "europe": { name: "Europe", continent: "EU" }, "asia": { name: "Asia", continent: "AS" }, "africa": { name: "Africa", continent: "AF" },
    "north america": { name: "North America", continent: "NA" }, "south america": { name: "South America", continent: "SA" }, "oceania": { name: "Oceania", continent: "OC" },
    "southeast asia": { name: "Southeast Asia", ccs: ["th", "sg", "my", "id", "vn", "ph", "kh", "la", "mm", "bn"] },
    "south east asia": { name: "Southeast Asia", ccs: ["th", "sg", "my", "id", "vn", "ph", "kh", "la", "mm", "bn"] },
    "east asia": { name: "East Asia", ccs: ["cn", "jp", "kr", "tw", "hk", "mo", "mn"] },
    "central asia": { name: "Central Asia", ccs: ["kz", "uz", "kg", "tj", "tm"] },
    "gulf": { name: "the Gulf", ccs: ["ae", "qa", "om", "bh", "kw", "sa"] }, "middle east": { name: "the Middle East", ccs: ["ae", "qa", "om", "bh", "kw", "sa", "jo", "il", "lb", "tr", "eg", "ir", "iq"] },
    "scandinavia": { name: "Scandinavia", ccs: ["no", "se", "dk", "fi", "is"] }, "caribbean": { name: "the Caribbean", ccs: ["jm", "bb", "tt", "bs", "do", "cu", "lc", "gd", "dm", "ag", "kn", "vc"] },
    "balkans": { name: "the Balkans", ccs: ["al", "ba", "bg", "hr", "me", "mk", "rs", "si", "xk", "gr"] },
    "neighbours": { name: "India's neighbours", ccs: ["np", "bt", "lk", "bd", "mv", "mm", "pk", "af"] },
  };
  const groupOf = (s) => GROUPS[norm(s)] || null;
  const ALL_IN = AIRPORTS_IN.map((a) => a.code);
  for (const k of ["india", "all india", "whole india", "full india", "entire india", "pura india", "poora india", "anywhere in india"]) REGIONS[k] = ALL_IN;
  for (const [k, st] of Object.entries(ZONES)) { REGIONS[k] = inStates(st); REGIONS[k.replace(" india", "")] = REGIONS[k]; }
  REGIONS["north east india"] = REGIONS["northeast india"]; REGIONS["north east"] = REGIONS["northeast india"];
  for (const st of new Set(AIRPORTS_IN.map((a) => a.state))) REGIONS[st.toLowerCase()] = inStates([st]);
  const NCR = ["DEL", "HDO", "DXN"]; // Noida International (Jewar) is listed under UP but serves NCR
  Object.assign(REGIONS, { "noida": NCR, "gurgaon": NCR, "gurugram": NCR, "ghaziabad": NCR, "faridabad": NCR, "greater noida": NCR, "mumbai": ["BOM", "NMI"], "bombay": ["BOM", "NMI"], "navi mumbai": ["NMI", "BOM"], "delhi ncr": NCR, "ncr": NCR, "up": inStates(["Uttar Pradesh"]), "j&k": inStates(["Jammu and Kashmir"]), "kashmir": inStates(["Jammu and Kashmir"]), "himachal": inStates(["Himachal Pradesh"]), "mp": inStates(["Madhya Pradesh"]), "tn": inStates(["Tamil Nadu"]), "ap": inStates(["Andhra Pradesh"]), "bengal": inStates(["West Bengal"]) });
  const INTL = new Set(["DEL", "DXN", "ATQ", "IXC", "JAI", "LKO", "VNS", "SXR", "BOM", "BLR", "MAA", "HYD", "COK", "TRV", "CCU", "AMD", "GOI", "GOX", "PNQ", "CJB", "IXE", "CCJ", "TRZ", "BBI", "GAU", "IXB", "NAG", "GAY", "IXA", "VTZ"]);
  // entry without a prior visa for Indian passports (Henley data via Business Today, Jul 2026); always check before travel
  const VISA = {};
  "Angola,Barbados,Bhutan,British Virgin Islands,Cook Islands,Dominica,Fiji,Grenada,Haiti,Jamaica,Kazakhstan,Kiribati,Macao,Macau,Malaysia,Mauritius,Micronesia,Montserrat,Nepal,Niue,Philippines,Qatar,Rwanda,Senegal,St. Vincent and the Grenadines,Gambia,The Gambia,Trinidad and Tobago,Vanuatu".split(",").forEach((c) => (VISA[c.toLowerCase()] = "Visa-free"));
  "Burundi,Cambodia,Cape Verde,Comoros,Djibouti,Ethiopia,Guinea-Bissau,Indonesia,Jordan,Laos,Madagascar,Maldives,Marshall Islands,Mongolia,Mozambique,Myanmar,Palau,Samoa,Sierra Leone,Sri Lanka,St. Lucia,Tanzania,Thailand,Timor-Leste,Tuvalu,Zimbabwe".split(",").forEach((c) => (VISA[c.toLowerCase()] = "Visa on arrival"));
  "Kenya,Seychelles,St. Kitts and Nevis".split(",").forEach((c) => (VISA[c.toLowerCase()] = "eTA"));
  // "no prior visa" label for an Indian passport (visa-free or visa on arrival); detailed rules live in lib/visa.js
  const visaOf = (country, date) => {
    const V = root.RackrVisa;
    if (V) { const r = V.rule(country, date); if (r && r.s !== "unknown") return r.noPrior ? r.label : null; }
    return VISA[String(country || "").toLowerCase().trim()] || null;
  };
  const norm = (s) => String(s || "").toLowerCase().replace(/\b(?:all|every|any|the)?\s*airports?\b|\ball\b/g, " ").replace(/\s+/g, " ").trim();
  // Indian zones first, then any state/province worldwide (California, Bavaria, Ontario...) from the bundled airport list
  const regionOf = (s) => {
    const k = norm(s);
    if (REGIONS[k]) return REGIONS[k];
    const W = root.RackrWorld;
    if (!W || !k || CITY_NAMES.includes(k) || COUNTRIES[k] || GROUPS[k]) return null;
    const list = W.byRegionName(k).map((a) => a.code);
    return list.length > 1 ? list.slice(0, 120) : null;
  };
  // countries people fly to: Skyscanner country code + main airports (hubs first)
  const COUNTRIES = {};
  [["china", "cn", "PVG PEK CAN CTU SZX"], ["japan", "jp", "NRT HND KIX"], ["thailand", "th", "BKK DMK HKT"], ["uae", "ae", "DXB AUH SHJ"], ["united arab emirates", "ae", "DXB AUH SHJ"],
   ["usa", "us", "JFK EWR SFO LAX ORD"], ["america", "us", "JFK EWR SFO LAX ORD"], ["united states", "us", "JFK EWR SFO LAX ORD"], ["uk", "gb", "LHR LGW MAN"], ["united kingdom", "gb", "LHR LGW MAN"], ["england", "gb", "LHR LGW MAN"],
   ["singapore", "sg", "SIN"], ["malaysia", "my", "KUL"], ["indonesia", "id", "DPS CGK"], ["vietnam", "vn", "SGN HAN DAD"], ["sri lanka", "lk", "CMB"], ["nepal", "np", "KTM"], ["maldives", "mv", "MLE"],
   ["australia", "au", "SYD MEL BNE PER"], ["canada", "ca", "YYZ YVR"], ["germany", "de", "FRA MUC"], ["france", "fr", "CDG"], ["italy", "it", "FCO MXP"], ["spain", "es", "MAD BCN"], ["netherlands", "nl", "AMS"], ["switzerland", "ch", "ZRH GVA"],
   ["saudi arabia", "sa", "JED RUH"], ["saudi", "sa", "JED RUH"], ["qatar", "qa", "DOH"], ["oman", "om", "MCT"], ["turkey", "tr", "IST SAW"], ["south korea", "kr", "ICN"], ["korea", "kr", "ICN"], ["hong kong", "hk", "HKG"], ["russia", "ru", "SVO DME"],
   ["egypt", "eg", "CAI"], ["bhutan", "bt", "PBH"], ["bangladesh", "bd", "DAC"], ["philippines", "ph", "MNL"], ["kazakhstan", "kz", "ALA"], ["georgia", "ge", "TBS"], ["azerbaijan", "az", "GYD"], ["uzbekistan", "uz", "TAS"],
   ["kenya", "ke", "NBO"], ["mauritius", "mu", "MRU"], ["new zealand", "nz", "AKL"], ["taiwan", "tw", "TPE"], ["cambodia", "kh", "PNH"], ["myanmar", "mm", "RGN"], ["greece", "gr", "ATH"], ["ireland", "ie", "DUB"], ["south africa", "za", "JNB CPT"], ["india", "in", "DEL BOM BLR MAA CCU HYD"], ["china", "cn", "PVG PEK CAN CTU SZX"]]
    .forEach(([n, cc, a]) => (COUNTRIES[n] = { name: n.replace(/\b\w/g, (x) => x.toUpperCase()).replace(/^(Uae|Usa|Uk|Us)$/, (x) => x.toUpperCase()), cc, airports: a.split(" ") }));
  const countryOf = (s) => COUNTRIES[norm(s)] || null;

  // ---------- shopping filters ----------
  function parseShop(prompt) {
    const t = clean(prompt);
    const f = { kind: "shop", minDisc: 0, maxDisc: 100, minPrice: "", maxPrice: "", sort: "disc", include: "", exclude: "", onlyDiscounted: false, hideOthers: true };
    let m;
    if ((m = t.match(/between (\d{1,2}) ?%? (?:and|to|-) ?(\d{1,3}) ?%/))) { f.minDisc = +m[1]; f.maxDisc = +m[2]; f.onlyDiscounted = true; }
    else if ((m = t.match(/(\d{1,2}) ?% ?(?:-|to) ?(\d{1,3}) ?%/))) { f.minDisc = +m[1]; f.maxDisc = +m[2]; f.onlyDiscounted = true; }
    else if ((m = t.match(/(?:at ?least|min(?:imum)?|over|above|more than)? ?(\d{1,2}) ?% ?(?:\+|plus|or more|off|discount)/))) { f.minDisc = +m[1]; f.onlyDiscounted = true; }
    if ((m = t.match(/(?:under|below|less than|within|max|upto|up to|cheaper than) (?:rs |\$ ?)?([\d,]+k?)/))) f.maxPrice = NUM(m[1]);
    if ((m = t.match(/(?:above|over|more than|min(?:imum)? price) (?:rs |\$ ?)?([\d,]+k?)(?! ?%)/))) f.minPrice = NUM(m[1]);
    if (/cheapest|lowest price|sasta|low to high/.test(t)) f.sort = "low";
    if (/biggest saving|most saving|save the most/.test(t)) f.sort = "savings";
    // ratings: "4 stars and up", "rated 4.5+", "best rated", "most reviewed", "best value"
    const st = t.match(/\b([1-5](?:\.\d)?)\s*(?:\+|stars?|★)\s*(?:\+|and (?:up|above)|or more|plus)?/) || t.match(/\brat(?:ed|ing)\s*(?:above|over|at least|min(?:imum)?)?\s*([1-5](?:\.\d)?)/);
    if (st && /star|★|rat|\+/.test(st[0])) { f.minRating = +st[1]; if (f.sort === "disc" && !/%|off|discount|sale|deal/.test(t)) f.sort = "rating"; }
    if (/\b(top|best|highest)[ -]rated|\bbest ratings?\b|\bhighest ratings?\b/.test(t)) f.sort = "rating";
    if (/\bmost (?:reviewed|reviews|ratings|popular)\b/.test(t)) f.sort = "reviews";
    if (/\bbest value\b|\bvalue for money\b|\bpaisa vasool\b|\bbest (?:one|pick|option) (?:under|below)/.test(t)) f.sort = "best";
    if (/\bmax\w* (?:discount|disc|off)|\b(?:biggest|highest|most|best|zyada|jyada)\w* (?:amount of )?(?:discount|disc|off)|best deal|discount max/.test(t)) { f.sort = /cheapest|lowest|sasta/.test(t) ? "value" : "disc"; f.onlyDiscounted = true; }
    if (/on sale|discounted|only sale/.test(t)) f.onlyDiscounted = true;
    const ex = [...t.matchAll(/\b(?:no|without|not|exclude|except) ([a-z]+)/g)].map((x) => x[1]).filter((w) => !/^(more|less|than)$/.test(w));
    if (ex.length) f.exclude = ex.join(", ");
    const inc = t.match(/\b(?:only|just|show) ([a-z]+)\b/);
    if (inc && !/^(sale|discounted|items?|products?|deals?|me)$/.test(inc[1])) f.include = inc[1];
    return f;
  }

  // words that describe the product itself ("linen shirts" -> linen, shirt), used as must-match terms
  const FILLER = new Set("show me find get give list all the a an any some with without no not only just and or of for in on to from at by than less more under below above over between upto up max min minimum maximum atleast least cheapest cheap lowest highest best biggest most top deals deal discount discounts off sale sales saving savings price prices priced rs inr items item products product things stuff options option please amount lot much really very search where hdfc icici sbi axis kotak debit credit card cards offer offers bank emi upi cashback coupon code using sasta sabse wala wali ke ki ka me mujhe dikhao do hai what which is are can you i want need looking buy".split(" "));
  const BRANDS = { nb: "new balance", ck: "calvin klein", ua: "under armour", hm: "h&m", ae: "american eagle", tnf: "the north face", ab: "allen solly", lp: "louis philippe", rl: "ralph lauren", af: "abercrombie" };
  const expandBrands = (s) => String(s).replace(/\b([a-z]{2,3})\b/gi, (w) => BRANDS[w.toLowerCase()] || w);
  function productWords(prompt) {
    prompt = expandBrands(prompt);
    return clean(prompt).replace(/\d+[\d,]*\s*k?\s*%?/g, " ").split(/[^a-z]+/)
      .filter((w) => w.length > 2 && !FILLER.has(w) && !/^(max|mini|disc|dsic|cheap|chep|lowe|highe|bigg|offe|wher|whre|plz|pls|sast|chahiy|star|rated|rating|review|value|popular|hotel|restaurant|place|stay|option|item|product|thing|stuff|listing|result)/.test(w))
      .map((w) => (w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 3 && /(sh|ch|x|ss)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w))
      .slice(0, 4);
  }
  // instant (no AI) when the request is about price/discount ranking; AI for actions like search, open, compare, add to cart
  const ACTION = /\b(open|go to|goto|navigate|click|add to (cart|bag|wishlist)|login|log in|sign|compare|size|sizes|colour|color options|details|tell me about|what is|explain|book|checkout|apply coupon|track|cancel|return)\b/i;
  const RANKING = /%|\boff\b|discount|under|below|above|over|between|cheap|lowest|highest|biggest|sale|saving|deal|price|sasta|budget|max(imum)? discount|best|rated|rating|stars?|★|reviewed|value/i;
  function localShop(prompt) {
    if (ACTION.test(prompt) || !RANKING.test(prompt)) return null;
    const f = parseShop(prompt);
    const ex = new Set(productWords(f.exclude.replace(/,/g, " ")));
    const words = productWords(prompt.replace(/\b(no|without|not|exclude|except)\s+[a-z]+/gi, " ")).filter((w) => !ex.has(w));
    if (words.length && !f.include) f.all = words.join(", ");
    return f;
  }

  function isFlightPrompt(p) {
    return /\b(flights?|fly|airfare|plane|tickets? to|airline)\b/i.test(p) || / se .+ (?:flight|ticket)/i.test(p);
  }

  // a flight request even without the word "flight": two places, or a country/region/group as the destination
  function looksLikeFlight(p) {
    if (isFlightPrompt(p)) return true;
    const x = parseFlight(p);
    const place = (q) => !!q && (!!regionOf(q) || !!countryOf(q) || !!groupOf(q) || known().includes(q) || /^[a-z]{3}$/.test(q));
    return (place(x.from) && place(x.to)) || (place(x.from) && x.explore && /\b(anywhere|everywhere|kahin|any ?where|abroad|visa)\b/i.test(p)) || (!!x.to && (!!countryOf(x.to) || !!groupOf(x.to)) && !!x.from);
  }
  const searchQuery = (prompt) => productWords(prompt).join(" ");
  // multi-city and open-jaw: "delhi to bangkok in march, then bali, then back to delhi",
  // "fly into bangkok and out of phuket from delhi in may", "mumbai to dubai on 3 jan then istanbul on 8 jan"
  function parseMulti(prompt, now = new Date()) {
    const t = clean(prompt);
    const nightsOf = (p) => { const m = p.match(/(\d{1,2})\s*(?:nights?|days?|raat|din)\b/); return m ? (/day|din/.test(m[0]) ? Math.max(1, +m[1] - 1) : +m[1]) : null; };
    // open jaw
    const oj = t.match(/\binto ([a-z .]+?)\s*(?:,|and)?\s*(?:fly |come )?(?:back )?out of ([a-z .]+?)(?=\s+(?:in|on|from|for|during|between|next|this|\d)\b|\s*,|\s*$)/);
    if (oj) {
      const base = parseFlight(t.replace(oj[0], " "), now);
      const origin = base.from || (t.match(/\bfrom ([a-z .]+?)(?= in | on | for |,| $)/) || [])[1];
      if (origin) return { legs: [{ from: norm(origin), to: norm(oj[1]), months: base.monthSet ? base.months : null, dates: base.dates || null }, { from: norm(oj[2]), to: norm(origin), months: null, dates: null, stay: nightsOf(t) }], openJaw: true, months: base.months };
    }
    if (!/\b(then|after that|and then|multi ?city)\b/.test(t) && (t.match(/ to /g) || []).length < 2) return null;
    const parts = t.split(/\s*(?:,|;|\bthen\b|\bafter that\b|\band then\b)\s*/).map((x) => x.replace(/^\s*(?:and|fly|go|multi ?city)\s+/, "").trim()).filter(Boolean);
    if (parts.length < 2) return null;
    const legs = [];
    let origin = null, prev = null;
    for (const raw of parts) {
      const p = " " + raw + " ";
      const back = /\b(back|home|return|wapas)\b/.test(p);
      let f = parseFlight(back ? p.replace(/\b(?:fly |go |come )?(?:back|return|wapas)\b/g, " ") : p, now);
      let to = f.to, from = f.from;
      if (/^(back|home|return)$/.test(from)) from = "";
      if (!to) {
        const bare = norm(raw.replace(/\b(?:back|home|return|wapas|to|fly|go|in|on|for|\d{1,2}\s*(?:nights?|days?)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|\d{1,2}(?:st|nd|rd|th)?)\b/g, " ").replace(/\s+/g, " ").trim());
        to = bare || (back ? origin : "");
      }
      if (back && (!to || to === "home")) to = origin;
      if (!from) from = prev;
      if (!from || !to || from === to) {
        // a part that only adds nights or a date ("3 nights", "on 8 jan") belongs to the previous leg's stay
        if (legs.length && !to) { const n = nightsOf(p); if (n) legs[legs.length - 1].stay = n; continue; }
        return null;
      }
      legs.push({ from, to, months: f.monthSet ? f.months : null, dates: f.dates || null, stay: nightsOf(p) });
      origin = origin || from; prev = to;
    }
    return legs.length >= 2 ? { legs, months: parseFlight(t, now).months } : null;
  }
  root.RackrAsk = { parseMulti, parseDates, regionOf, countryOf, groupOf, norm, GEO, AIRPORTS_IN, REGIONS, INTL, visaOf, parseFlight, parseShop, isFlightPrompt, looksLikeFlight, monthIdx, localShop, productWords, searchQuery };
  if (typeof module !== "undefined") module.exports = root.RackrAsk;
})(typeof globalThis !== "undefined" ? globalThis : this);
