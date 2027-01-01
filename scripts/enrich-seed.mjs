// Fills empty details in src/seed.json from OpenStreetMap (address, hours, website, what a place offers).
// Names, locations and closures are never changed here: those wait for the head admin. Answers are cached in data/osm/.
import fs from "node:fs";
import { compare, overpassQuery } from "../src/rules.js";
fs.mkdirSync("data/osm", { recursive: true });
// node scripts/enrich-seed.mjs new = only places that were never looked up
const only = process.argv[2] === "new";
const all = JSON.parse(fs.readFileSync("src/seed.json", "utf8")), seed = only ? all.filter((p) => !p.checkedAt) : all, STEP = 30, n = { confirmed: 0, unverified: 0 }, later = {};
for (let i = 0; i < seed.length; i += STEP) {
  const part = seed.slice(i, i + STEP), f = `data/osm/${only ? "new-" : ""}${i}.json`;
  for (let t = 1; !fs.existsSync(f); t++) {
    try {
      const r = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "place-map-check/1.0" }, body: "data=" + encodeURIComponent(overpassQuery(part)), signal: AbortSignal.timeout(70_000) });
      if (!r.ok) throw new Error(r.status); const d = await r.json(); if (!Array.isArray(d.elements) || d.remark) throw new Error(d.remark || "no elements");
      fs.writeFileSync(f, JSON.stringify(d)); console.log(i, d.elements.length); await new Promise((x) => setTimeout(x, 2500));
    } catch (e) { console.log(i, "again:", String(e.message)); if (t > 6) throw e; await new Promise((x) => setTimeout(x, t * 15_000)); }
  }
  const elements = JSON.parse(fs.readFileSync(f)).elements;
  for (const p of part) {
    const r = compare({ address: "", hours: "", website: "", status: "open", ...p }, elements); n[r.result]++;
    p.result = r.result; p.osm = r.osm || ""; p.tags = { ...p.tags, ...r.tags }; p.checkedAt = Math.round(fs.statSync(f).mtimeMs);
    for (const s of r.suggestions) if (["address", "hours", "website"].includes(s.kind)) Object.assign(p, s.set); else later[s.kind] = (later[s.kind] || 0) + 1;
  }
}
fs.writeFileSync("src/seed.json", "[\n" + all.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");
console.log(n, "left for the admin:", later, "address", seed.filter((p) => p.address).length, "hours", seed.filter((p) => p.hours).length, "website", seed.filter((p) => p.website).length);
