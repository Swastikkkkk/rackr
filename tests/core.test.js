// visa rules, transit checks, multi-city parsing, sale filters. Run: node tests/core.test.js
global.self = global;
require("../lib/world-airports.js");
require("../lib/visa.js");
require("../src/ask.js");
const E = require("../src/engine.js");
const V = self.RackrVisa, A = self.RackrAsk;
let pass = 0, fail = 0;
const t = (name, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", name); } };

// visa
t("Thailand visa-free 30", V.rule("Thailand").s === "free" && V.rule("Thailand").stay === 30);
t("Malaysia free in 2026", V.rule("MY", "2026-12-20").s === "free");
t("Malaysia e-visa from 2027", V.rule("MY", "2027-01-05").s === "evisa" && V.rule("MY", "2027-01-05").expired);
t("Japan needs visa with lead", V.rule("Japan").s === "visa" && V.rule("Japan").lead === 10);
t("France Schengen docs + EU link", V.rule("France").docs.some((d) => /insurance/i.test(d)) && V.rule("France").apply.some(([, u]) => /europa\.eu/.test(u)));
t("India itself has no rule", V.rule("India") === null);
t("unknown country -> check", V.rule("Peru").s === "unknown");
t("aliases", V.ccOf("UAE") === "AE" && V.ccOf("South Korea") === "KR" && V.ccOf("Turkey") === "TR");
t("city codes", V.airportCc("TYOA", "Tokyo") === "JP" && V.airportCc("CSHA", "Shanghai") === "CN" && V.airportCc("DEL") === "IN");
t("all official links are https/gov-ish", Object.values(V.data()).every((r) => (r.apply || []).concat(r.before || []).every(([, u]) => /^https?:\/\//.test(u))));
t("arrival card windows", V.rule("TH").before[0][2] === 3 && V.rule("MV").before[0][2] === 4);
t("overrides apply", (() => { const old = V.data().KZ; V.setOverrides({ checked: "Jan 2027", rules: { KZ: { s: "visa", apply: [] } } }); const ok = V.rule("KZ").s === "visa" && V.checked === "Jan 2027"; V.data().KZ = old; return ok; })());
// transit
t("UK DATV", V.transit({ cc: "GB", destCc: "US" }).need === true);
t("Germany no ATV", V.transit({ cc: "DE", destCc: "US" }).need === false);
t("Netherlands ATV likely", V.transit({ cc: "NL", destCc: "US" }).need === true);
t("Schengen dest covers Schengen layover", V.transit({ cc: "NL", destCc: "FR", destSchengen: true }) === null);
t("US always", V.transit({ cc: "US", destCc: "MX" }).need === true);
t("China 24h", V.transit({ cc: "CN", mins: 300, destCc: "US" }).need === false && V.transit({ cc: "CN", mins: 1600, destCc: "US" }).need === true);
t("self-transfer in visa country", V.transit({ cc: "TR", selfTransfer: true, destCc: "GB" }).need === true);
t("self-transfer in visa-free country", V.transit({ cc: "TH", selfTransfer: true, destCc: "ID" }).need === false);
t("Gulf airside ok", V.transit({ cc: "AE", destCc: "GB" }).need === false);
// multi-city
const now = new Date("2026-12-12");
const legs = (q) => (A.parseMulti(q, now) || { legs: [] }).legs.map((l) => `${l.from}>${l.to}`).join(",");
t("multi then/back", legs("delhi to bangkok in march, then bali, then back to delhi") === "delhi>bangkok,bangkok>bali,bali>delhi");
t("multi back home", legs("mumbai to dubai on 3 jan then istanbul on 8 jan then back home") === "mumbai>dubai,dubai>istanbul,istanbul>mumbai");
t("multi nights", A.parseMulti("delhi to paris 5 nights then rome 3 nights then delhi", now).legs[0].stay === 5);
t("open jaw", legs("fly into bangkok and out of phuket from delhi in may") === "delhi>bangkok,phuket>delhi" && A.parseMulti("fly into bangkok and out of phuket from delhi in may", now).openJaw);
t("plain route is not multi", A.parseMulti("delhi to goa cheapest", now) === null && A.parseMulti("delhi to goa, cheapest in march", now) === null);
t("round trip is not multi", A.parseMulti("delhi to goa and back in march", now) === null);
// engine
const P = [{ title: "Linen shirt", price: 999, original: 2499, discount: 60, rating: 4.3, reviews: 1200 }, { title: "Cotton shirt", price: 1499, original: 1999, discount: 25, rating: 3.9, reviews: 40 }, { title: "Linen trousers", price: 1799, original: 1799, discount: 0, rating: 4.6, reviews: 15 }];
t("min discount", E.apply(P, { minDisc: 50 }).length === 1);
t("max price", E.apply(P, { maxPrice: 1500 }).length === 2);
t("keyword all", E.apply(P, { all: "linen shirt" }).length === 1);
t("rating filter", E.apply(P, { minRating: 4 }).length === 2);
t("sort disc", E.apply(P, { sort: "disc" })[0].title === "Linen shirt");
t("sort best trusts reviews", E.apply(P, { sort: "best" })[0].title === "Linen shirt");
t("parse prices", E.parseNumber("Rs.1,999.00") === 1999 && E.parseNumber("1.299,50 €") === 1299.5 && E.parseNumber("$19.99") === 19.99);
console.log(`${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
