// How busy it is per hour, for the cars, cyclists and walkers on the map (Julie, 1 Jan 2027: slight traffic "according to historic data").
// Cyclists: the open counts of the Flemish road agency (AWV, Ecocounter), points in and around the four cities. Walkers: the counting cameras of the city of
// Ghent around the Korenmarkt (March to August 2022). Cars: not history but live, the road sensors of AWV: this picks the sensors, the Worker reads them.
// Live Google Maps traffic may not be copied. Writes site/js/hourly.js (share of the busiest hour) and src/sensors.js. Usage: node scripts/build-traffic.mjs 2026-09 2026-10
import fs from "node:fs"; import readline from "node:readline"; import { Readable } from "node:stream"; import { inZone } from "../site/js/zone.js";
const BASE = "https://opendata.apps.mow.vlaanderen.be/fietstellingen", KIND = { AUTOS: "car", FIETSERS: "bike", VOETGANGERS: "walk" }, months = process.argv.slice(2);
const lines = async function* (f) { const r = await fetch(`${BASE}/${f}`); if (!r.ok) throw new Error(`${f}: ${r.status}`); yield* readline.createInterface({ input: Readable.fromWeb(r.body) }); };
const cut = (l) => l.split(/[,;](?=(?:[^"]*"[^"]*")*[^"]*$)/).map((x) => x.replace(/^"|"$/g, ""));
const sites = new Set(); for await (const l of lines("sites.csv")) { const c = cut(l); if (inZone({ lng: +c[2], lat: +c[3] })) { sites.add(c[0]); if (months.some((m) => m >= "2026-07")) sites.add(c[1]); } }
const sum = {}, days = {}, seen = {};
for (const m of months) for await (const l of lines(`data-${m}.csv`)) {
  const [site, , type, from, , n] = cut(l); seen[type] = (seen[type] || 0) + 1; const k = KIND[type]; if (!k || !sites.has(site)) continue;
  const d = new Date(from.slice(0, 10) + "T12:00:00Z").getUTCDay(), day = d === 0 ? 2 : d === 6 ? 1 : 0, h = +from.slice(11, 13); if (!(h >= 0)) continue;
  ((sum[k] ||= [0, 1, 2].map(() => Array(24).fill(0)))[day][h] += +n || 0); ((days[day] ||= new Set()).add(from.slice(0, 10)));
}
console.log("points", sites.size, seen, Object.fromEntries(Object.entries(days).map(([k, v]) => [k, v.size])), Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v.flat().reduce((a, b) => a + b, 0)])));
const out = {}; for (const [k, v] of Object.entries(sum)) { const mean = v.map((r, i) => r.map((x) => x / (days[i]?.size || 1))), top = Math.max(...mean.flat()); out[k] = mean.map((r) => r.map((x) => +(x / top).toFixed(2))); }
const Q = new URLSearchParams({ select: "avg(count) as n", group_by: "hour(ts) as h, date_format(ts, 'e') as d", where: "objectclass='pedestrian'", timezone: "Europe/Brussels", limit: "200" });
const g = await (await fetch(`https://data.stad.gent/api/explore/v2.1/catalog/datasets/druktemeting-gent-omgeving-korenmarkt-2022/records?${Q}`)).json(); console.log("Ghent", g.results?.length, JSON.stringify(g.results?.slice(0, 2) || g));
const walk = [0, 1, 2].map(() => Array.from({ length: 24 }, () => [])); for (const r of g.results) { const d = +r.d % 7; walk[d === 0 ? 2 : d === 6 ? 1 : 0][+r.h].push(r.n); }
const avg = walk.map((day) => day.map((x) => x.reduce((a, b) => a + b, 0) / (x.length || 1))), most = Math.max(...avg.flat()); out.walk = avg.map((r) => r.map((x) => +(x / most).toFixed(2)));
if (!out.bike || !(most > 0)) throw new Error("no cyclists or walkers counted");
// at most 120 road sensors, spread evenly over the lanes in the area
const conf = await (await fetch("http://miv.opendata.belfla.be/miv/configuratie/xml")).text(), lane = [...conf.matchAll(/<meetpunt unieke_id="(\d+)">[\s\S]*?<Rijstrook>(\w+)<[\s\S]*?<lengtegraad_EPSG_4326>([\d,]+)<[\s\S]*?<breedtegraad_EPSG_4326>([\d,]+)</g)].filter((m) => /^R[123]0$/.test(m[2]) && inZone({ lng: +m[3].replace(",", "."), lat: +m[4].replace(",", ".") })).map((m) => +m[1]);
const pick = lane.filter((_, i) => i % Math.ceil(lane.length / 120) === 0); console.log("sensors", lane.length, pick.length); fs.writeFileSync("src/sensors.js", `// Made by scripts/build-traffic.mjs: road sensors of AWV in and around the four cities\nexport const SENSORS = ${JSON.stringify(pick)};\n`);
fs.writeFileSync("site/js/hourly.js", `// Made by scripts/build-traffic.mjs from the open counts of Agentschap Wegen en Verkeer (bike, ${months.join(" and ")}) and the city of Ghent (walk, 2022): share of the busiest hour, [weekday, Saturday, Sunday][hour]\nexport const HOURLY = ${JSON.stringify(out)};\n`); console.log(JSON.stringify(out));
