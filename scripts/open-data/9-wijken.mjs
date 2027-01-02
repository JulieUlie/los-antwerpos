// The official neighbourhoods of Antwerp, Brussels and Ghent with the official figures on origin -> site/wijken.json
// Run from apps/los-antwerpos: node scripts/open-data/9-wijken.mjs . Input in data/wijken/ (not published), all open data:
//   nat-antwerp.json  stadincijfers.antwerpen.be/viewerservices/odata, basecube2 / etn_geo_3egen_omschr2 / ggw7, 1 Jan 2026: origin, parents included
//   nat-ghent.json    gent.incijfers.be/viewerservices/odata, dna_kubus1116_hnatdetail_zreg / dna_nationaliteiten_detail / ggw7, 2026: origin
//   brussels.txt      wijkmonitoring.brussels (IBSA), 2025, per thousand: zone, FR, new EU states, TR, EU14, Latin America, North Africa, Sub-Saharan Africa: NATIONALITY, not origin
//   geo-*.json        borders: geodata.antwerpen.be portal_publiek2/97, data.stad.gent stadswijken-gent, opendata.brussels.be quartiers-du-monitoring (CC0)
// Figures of five people or fewer are already hidden by the cities; areas with under 1000 inhabitants (port, parks) get no floor here.
import fs from "node:fs";
import { NATIONS } from "../../site/js/nations.js"; import { outlines } from "../../site/js/outline.js";
const read = (f) => fs.readFileSync(`data/wijken/${f}`, "utf8"), json = (f) => JSON.parse(read(f));
const KX = 70, KY = 111.2, CELL = 0.0125, DX = CELL / KX, DY = CELL / KY, HUES = 6;
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace("kuininge", "kruininge");
const CODE = {}; for (const [c, v] of Object.entries(NATIONS)) for (const s of [v.nl, v.en]) CODE[plain(s)] = c;
Object.assign(CODE, { joegoslavie: "YU", sovjetunie: "SU", tsjechoslowakije: "CS", usa: "US", verenigdestatenvanamerika: "US", bezettepalestijnsegebieden: "PS", democratischerepubliekcongo: "CD", somalia: "SO", filippijnen: "PH", belgie: "BE", brazilie: "BR" });
const wijken = [];
function origin(file, name) { // share per country, everything counted
  const d = json(file), total = {}, per = {}; for (const [land, by] of Object.entries(d.out)) for (const [g, v] of Object.entries(by)) { total[g] = (total[g] || 0) + v; (per[g] ||= {})[CODE[plain(land)] || "?"] = (per[g][CODE[plain(land)] || "?"] || 0) + v; }
  return new Map(d.geo.map(([g, n]) => [name(n), { people: total[g] || 0, mix: Object.fromEntries(Object.entries(per[g] || {}).map(([c, v]) => [c, v / total[g]])) }]));
}
const ant = origin("nat-antwerp.json", plain), gent = origin("nat-ghent.json", (n) => plain(n.replace(/\(Gent\)/, "")));
for (const f of json("geo-antwerp.json").features) { const [district, ...r] = f.properties.wijknaam.trim().replace("Kuininge", "Kruininge").split(" - "), rest = r.join(" - "), full = district === "Antwerpen" || plain(rest).includes(plain(district)) || !rest ? rest || district : `${district} ${rest}`, d = ant.get(plain(rest)) || ant.get(plain(district + rest)); if (!d) { console.log("no figures:", f.properties.wijknaam); continue; } wijken.push({ city: "antwerp", nl: full.replace(/ \((.*)\)/, " $1"), ...d, geo: f.geometry }); }
for (const f of json("geo-ghent.json").features) { const d = gent.get(plain(f.properties.wijk)) || [...gent].find(([n]) => n.startsWith(plain(f.properties.wijk).slice(0, 9)))?.[1]; if (!d) { console.log("no figures:", f.properties.wijk); continue; } wijken.push({ city: "ghent", nl: f.properties.wijk, ...d, geo: f.geometry }); }
const title = (s) => s.toLowerCase().replace(/(^|[\s\-(.])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase()).replace(/ (Ter|De|Der|Van|Du|Des|La|Le|Les|Et|Au|Aux|Sous|En)(?= )/g, (m) => m.toLowerCase()).replace(/\b(D|L)'/g, (m) => m.toLowerCase()).replace(/^./, (m) => m.toUpperCase()).replace(/\bIii\b/, "III").replace("Coovi", "COOVI").replace("Az-", "AZ-");
const bru = new Map(read("brussels.txt").trim().split(";").map((l) => { const [id, ...v] = l.split(",").map(Number); return [id, v.map((x) => x / 1000)]; }));
for (const f of json("geo-brussels.json").features) { const v = bru.get(f.properties.mdzone); if (!v) continue; const [FR, EU13, TR, all14, LAT, NAF, SSA] = v, mix = { FR, EU13, TR, EU14: Math.max(0, all14 - FR), LAT, NAF, SSA }; wijken.push({ city: "brussels", nl: title(f.properties.namedut), fr: title(f.properties.namefre), people: 1e4, mix, geo: f.geometry }); }
const keep = wijken.filter((w) => w.people >= 1000);
// every square belongs to the neighbourhood its middle lies in
const own = new Map(), key = (i, j) => i * 65536 + j, I0 = Math.floor(3.5 / DX), J0 = Math.floor(50.7 / DY);
keep.forEach((w, n) => { for (const poly of w.geo.type === "Polygon" ? [w.geo.coordinates] : w.geo.coordinates) { const ys = poly[0].map((p) => p[1]); for (let j = Math.floor(Math.min(...ys) / DY); j <= Math.max(...ys) / DY; j++) { const y = (j + 0.5) * DY, hit = []; for (const ring of poly) for (let i = 1; i < ring.length; i++) { const [a, b] = [ring[i - 1], ring[i]]; if (a[1] > y !== b[1] > y) hit.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } hit.sort((a, b) => a - b); for (let h = 0; h + 1 < hit.length; h += 2) for (let i = Math.ceil(hit[h] / DX - 0.5); (i + 0.5) * DX < hit[h + 1]; i++) if (!own.has(key(i - I0, j - J0))) own.set(key(i - I0, j - J0), n); } } });
const at = (i, j) => own.get(key(i, j));
// neighbours never share a colour
const next = keep.map(() => new Set()); for (const [k, n] of own) for (const o of [at(Math.floor(k / 65536) + 1, k % 65536), at(Math.floor(k / 65536), (k % 65536) + 1)]) if (o !== undefined && o !== n) { next[n].add(o); next[o].add(n); }
const hue = keep.map(() => -1), used = Array(HUES).fill(0); for (const n of keep.map((_, i) => i).sort((a, b) => next[b].size - next[a].size)) { const taken = new Set([...next[n]].map((o) => hue[o])), free = [...Array(HUES).keys()].filter((h) => !taken.has(h)).sort((a, b) => used[a] - used[b]); if (!free.length) throw new Error("not enough colours"); hue[n] = free[0]; used[free[0]]++; }
// the outline: straight, slanting lines within 15 m of the real border, shared by the neighbours
const cells = keep.map(() => []); for (const [k, n] of own) cells[n].push([Math.floor(k / 65536), k % 65536]);
const rings = (n) => outlines(at, n, cells[n]).filter((r) => Math.abs(r.reduce((s, p, i) => (i ? s + r[i - 1][0] * p[1] - p[0] * r[i - 1][1] : 0), 0)) > 60).map((r) => r.slice(0, -1).flatMap(([x, y], i) => (i ? [x - r[i - 1][0], y - r[i - 1][1]] : [x, y]))); // the first corner, then steps; specks along the border are left out
const pct = (v) => Math.round(v * 1000) / 10; // one decimal
const out = { made: "2027-01-02", origin: [I0, J0], w: keep.map((w, n) => { const mix = Object.entries(w.mix).filter(([c, v]) => c !== "?" && v >= 0.004).sort((a, b) => b[1] - a[1]); return { c: w.city, n: w.nl, ...(w.fr && { f: w.fr }), h: hue[n], m: Object.fromEntries(mix.slice(0, 18).map(([c, v]) => [c, pct(v)])), r: rings(n) }; }) };
fs.writeFileSync("site/wijken.json", JSON.stringify(out)); console.log(keep.length, "neighbourhoods", fs.statSync("site/wijken.json").size >> 10, "kB, colours", used.join(" "), "rings", out.w.reduce((a, w) => a + w.r.length, 0));
for (const s of ["Kiel", "Borgerhout Intra muros noord", "Stadspark", "Rabot - Blaisantvest", "Matonge"]) { const w = out.w.find((x) => x.n === s); console.log(s, JSON.stringify(w?.m)); }
