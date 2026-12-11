// Rackr engine: price parsing, discount maths, filtering and sorting. No DOM.
(function (root) {
  const CUR = "(?:₹|€|£|¥|₱|₩|₺|(?:US|S|A|C|R|NZ|HK)?\\$|Rs\\.?|(?<![A-Za-z])(?:rs\\.?|RS\\.?|INR|Inr|inr|USD|usd|EUR|eur|GBP|gbp|AED|aed|SAR|Dhs?\\.?|DHS?\\.?|dhs?\\.?|kr|Kr|zł|CHF|RM)(?![A-Za-z]))";
  const NUM = "\\d[\\d,.\\u00a0\\u202f ]*\\d|\\d";
  const PRICE_RE = new RegExp(`${CUR}\\s?(?:${NUM})|(?:${NUM})\\s?${CUR}`, "g");
  const HAS_PRICE = new RegExp(`${CUR}\\s?\\d|\\d\\s?${CUR}`);

  // "Rs.1,999.00" -> 1999, "1.299,50 €" -> 1299.5, "$19.99" -> 19.99
  function parseNumber(s) {
    let t = String(s).replace(new RegExp(CUR, "g"), " ").replace(/[^\d.,]/g, "").replace(/^[.,]+|[.,]+$/g, "");
    if (!t) return null;
    const lastDot = t.lastIndexOf("."), lastComma = t.lastIndexOf(",");
    const dec = Math.max(lastDot, lastComma);
    if (dec > -1) {
      const tail = t.length - dec - 1;
      const sep = t[dec];
      const other = sep === "." ? "," : ".";
      // decimal only when 1-2 digits follow and it's the last separator kind used
      if (tail >= 1 && tail <= 2 && !(t.split(sep).length > 2)) {
        t = t.split(other).join("").replace(sep, ".");
      } else {
        t = t.replace(/[.,]/g, "");
      }
    }
    const n = parseFloat(t);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function findPrices(text) {
    const out = [];
    for (const m of String(text).matchAll(PRICE_RE)) {
      const n = parseNumber(m[0]);
      if (n != null) out.push(n);
    }
    return out;
  }

  function currencyOf(text) {
    const m = String(text).match(new RegExp(CUR));
    if (!m) return "";
    const c = m[0].toLowerCase();
    if (c === "₹" || c.startsWith("rs") || c === "inr") return "₹";
    return m[0];
  }

  // explicit "40% off" style labels (ignores things like "100% cotton")
  function explicitDiscount(text) {
    let best = 0;
    for (const m of String(text).matchAll(/(?:-|save\s|upto\s|up to\s)?(\d{1,2})\s?%\s?(off|discount|sale)?(?!\s*(?:with|on|using|via|back|cashback|instant|extra|bank|card|upi|coupon|code|first|app|\w*\s+card))/gi)) {
      if (/(extra|additional|bank|card|coupon|cashback)\W+(up ?to\W+)?$/i.test(String(text).slice(Math.max(0, m.index - 20), m.index))) continue;
      const v = +m[1];
      const marked = m[0].startsWith("-") || /save|up ?to/i.test(m[0]) || m[2];
      if (marked && v > best && v < 96) best = v;
    }
    return best;
  }

  // given current + original prices, compute discount %
  function discountOf(price, original, explicit) {
    if (price && original && original > price) return Math.round(((original - price) / original) * 100);
    return explicit || 0;
  }

  const norm = (s) => String(s || "").toLowerCase().replace(/[_\-/]+/g, " ").replace(/\s+/g, " ").trim();
  const terms = (s) => String(s || "").split(",").map(norm).filter(Boolean);
  const hit = (hay, term) => new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(hay);

  // product-type synonyms so "shoe" also finds sneakers and trainers
  const SYN = (() => {
    const groups = [["shoe", "sneaker", "trainer", "footwear", "loafer", "runner"], ["tshirt", "t shirt", "tee"], ["trouser", "pant", "chino", "jogger"], ["jacket", "coat", "puffer", "blazer", "windcheater"], ["dress", "gown"], ["bag", "backpack", "tote", "handbag", "sling"], ["watch", "smartwatch"], ["headphone", "earphone", "earbud", "airpod"], ["phone", "smartphone", "mobile"], ["jean", "denim"], ["hoodie", "sweatshirt"], ["sandal", "slider", "flip flop", "slipper"]];
    const m = {};
    for (const g of groups) for (const w of g) m[w] = g;
    return m;
  })();

  // filter = { minDisc, maxDisc, minPrice, maxPrice, include, exclude, sort, onlyDiscounted }
  function apply(products, f) {
    f = f || {};
    const inc = terms(f.include), exc = terms(f.exclude), all = terms(f.all);
    const minD = +f.minDisc || 0, maxD = f.maxDisc === "" || f.maxDisc == null ? 100 : +f.maxDisc;
    const minP = +f.minPrice || 0, maxP = +f.maxPrice || Infinity;
    let rows = products.filter((p) => {
      const d = p.discount || 0;
      if (d < minD || d > maxD) return false;
      if (f.onlyDiscounted && !d) return false;
      if (p.price != null && (p.price < minP || p.price > maxP)) return false;
      if (+f.minRating && !((p.rating || 0) >= +f.minRating)) return false;
      if (inc.length || exc.length || all.length) {
        const hay = norm(`${p.title} ${p.desc || ""} ${p.color || ""} ${p.category || ""}`);
        if (inc.length && !inc.some((t) => hit(hay, t))) return false;
        if (all.length && !all.every((t) => (SYN[t] || [t]).some((x) => hit(hay, x)))) return false;
        if (exc.some((t) => hit(hay, t))) return false;
      }
      return true;
    });
    const save = (p) => (p.original && p.price ? p.original - p.price : 0);
    const sorters = {
      disc: (a, b) => (b.discount || 0) - (a.discount || 0) || (a.price || 0) - (b.price || 0),
      value: (a, b) => (b.discount || 0) - (a.discount || 0) || (a.price || 0) - (b.price || 0),
      savings: (a, b) => save(b) - save(a),
      low: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
      high: (a, b) => (b.price || 0) - (a.price || 0),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0),
      reviews: (a, b) => (b.reviews || 0) - (a.reviews || 0),
      // well-rated AND trusted AND cheap: rating pulled toward 3.5 when there are few reviews, divided by relative price
      best: (a, b) => best(b) - best(a),
    };
    const prices = rows.map((p) => p.price).filter(Boolean).sort((x, y) => x - y);
    const mid = prices[Math.floor(prices.length / 2)] || 1;
    function best(p) { const n = p.reviews || 0, r = p.rating || 3; const bayes = (r * n + 3.3 * 100) / (n + 100); return bayes / Math.pow((p.price || mid) / mid, 0.3); }
    if (sorters[f.sort]) rows = rows.slice().sort(sorters[f.sort]);
    return rows;
  }

  function stats(products) {
    const ds = products.map((p) => p.discount || 0);
    const on = ds.filter(Boolean);
    return {
      count: products.length,
      discounted: on.length,
      maxDiscount: on.length ? Math.max(...on) : 0,
      avgDiscount: on.length ? Math.round(on.reduce((a, b) => a + b, 0) / on.length) : 0,
      rated: products.filter((p) => p.rating).length,
      minPrice: (() => { const ps = products.map((p) => p.price).filter(Boolean); return ps.length ? Math.min(...ps) : 0; })(),
      avgRating: (() => { const r = products.filter((p) => p.rating); return r.length ? Math.round((r.reduce((a, p) => a + p.rating, 0) / r.length) * 10) / 10 : 0; })(),
      buckets: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((lo) => ds.filter((d) => d >= lo && d < lo + 10 && (lo || d)).length),
    };
  }

  const PRESETS = [
    { name: "70%+ off", minDisc: 70, maxDisc: 100, sort: "disc", onlyDiscounted: true },
    { name: "Steals under 1k", minDisc: 40, maxDisc: 100, maxPrice: 1000, sort: "disc", onlyDiscounted: true },
    { name: "Biggest savings", minDisc: 1, maxDisc: 100, sort: "savings", onlyDiscounted: true },
  ];

  root.RackrEngine = { parseNumber, findPrices, currencyOf, explicitDiscount, discountOf, apply, stats, HAS_PRICE, PRESETS, norm };
  if (typeof module !== "undefined") module.exports = root.RackrEngine;
})(typeof globalThis !== "undefined" ? globalThis : this);
