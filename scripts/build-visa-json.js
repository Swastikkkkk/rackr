// writes docs/visa-rules.json from lib/visa.js so installed copies pick up rule changes without a new release
global.self = global;
require("../lib/world-airports.js");
require("../lib/visa.js");
const fs = require("fs");
const d = new Date();
const out = { checked: d.toLocaleString("en-GB", { month: "short", year: "numeric" }), updated: d.toISOString(), rules: self.RackrVisa.data() };
fs.writeFileSync(__dirname + "/../docs/visa-rules.json", JSON.stringify(out));
console.log("visa-rules.json:", Object.keys(out.rules).length, "countries");
