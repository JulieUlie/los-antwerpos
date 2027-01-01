// Adds data/fill.json (best-known places) and data/worship.json (houses of worship of every faith) to src/seed.json,
// and gives places that only had a generic name ("ATM", "Parkeerplaats") their real one, or leaves them out.
import fs from "node:fs";
import { cleanPlace, metres, norm, similarity } from "../src/rules.js";
import { feature } from "topojson-client";
// only Belgium is filled in and tidied; places elsewhere stay exactly as they were
const world = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-50m.json"));
const { type, coordinates } = feature(world, world.objects.countries).features.find((f) => f.properties.name === "Belgium").geometry;
const poly = (type === "Polygon" ? [coordinates] : coordinates).map((p) => p[0]).sort((a, b) => b.length - a.length)[0];
// Wikidata items that are an event, a prize, a group or a work indoors, not a place to go to
const NOT_A_PLACE = /drame du Heysel|aanval op|European Union Prize|Begijnhoven in Vlaanderen|Madonna met kind|plan Jaune|Vlaams Instituut voor de Zee|Tour japonaise|Génie du Mal/i;
const inBelgium = (p) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > p.lat !== d > p.lat && p.lng < ((c - a) * (p.lat - b)) / (d - b) + a) hit = !hit; } return hit; };
if (!inBelgium({ lat: 51.22, lng: 4.4 }) || inBelgium({ lat: 51.44, lng: 5.48 })) throw new Error("The outline of Belgium is wrong");
let seed = JSON.parse(fs.readFileSync("src/seed.json", "utf8")).filter((p) => !p.added);
const osm = fs.readdirSync("data/osm").flatMap((f) => JSON.parse(fs.readFileSync(`data/osm/${f}`)).elements);
const GENERIC = /^(atm|parkeerplaats|parking|car park|toilet|wc|restroom|cemetery|fietsenrek|fietsenstalling|bicycle parking( area)?|nachtwinkel|night ?shop|krantenwinkel|basketbalveld|kiosk|cave|lantaarn)$/i, report = { named: [], dropped: [], added: 0, known: 0, refused: [] };
seed = seed.filter((p) => {
  if (!GENERIC.test(p.name) || !inBelgium(p)) return true;
  const want = { atm: ["atm", "bank"], parking: ["parking", "bicycle_parking"], cemetery: ["grave_yard"], nightshop: ["convenience", "kiosk", "newsagent"], sport: ["pitch"] }[p.cats[0]] || [];
  const near = osm.filter((e) => (want.includes(e.tags?.amenity) || want.includes(e.tags?.shop) || want.includes(e.tags?.leisure)) && (e.lat ?? e.center?.lat)).map((e) => ({ e, d: metres(p, { lat: e.lat ?? e.center.lat, lng: e.lon ?? e.center.lon }) })).sort((a, b) => a.d - b.d).find((x) => x.d < 60 && x.e.tags.name && !GENERIC.test(x.e.tags.name));
  if (!near) { report.dropped.push(p.name); return false; }
  p.name = near.e.tags.name; report.named.push(p.name); return true;
});
for (const f of ["fill", "worship"]) for (const x of JSON.parse(fs.readFileSync(`data/${f}.json`))) {
  const website = cleanPlace({ website: x.website }).errors.length ? "" : x.website;
  const p = { name: x.name[0].toUpperCase() + x.name.slice(1), cats: x.cats, lat: x.lat, lng: x.lng, ...(website ? { website } : {}), links: x.links, tags: x.faith ? { faith: x.faith } : { kind: x.types.slice(0, 120) }, added: 1 };
  if (/^Q\d+$/.test(p.name) || NOT_A_PLACE.test(p.name)) continue;
  if (!inBelgium(p) && !(p.lat > 51.2 && p.lng < 3)) { report.refused.push(`${p.name}: outside Belgium`); continue; }
  const { errors } = cleanPlace({ name: p.name, cats: p.cats, lat: p.lat, lng: p.lng }, { create: true });
  if (errors.length) { report.refused.push(`${p.name}: ${errors[0]}`); continue; }
  if (/cathedral|church|basilica/.test(x.types || "") && p.cats[0] === "museum") p.cats = ["monument"];
  // the same building under its English and its local name
  const ALIAS = [[/castle of the counts/i, /gravensteen/i], [/malines/i, /station mechelen/i], [/zinneke pis/i, /het zinneke/i], [/cathedral of our lady/i, /^onze-lieve-vrouwekathedraal$/i]];
  const holy = x.faith || /cathedral|church|basilica/.test(x.types || "");
  const same = seed.find((s) => ALIAS.some(([a, b]) => a.test(s.name) && b.test(p.name) && metres(s, p) < 400) || (holy && metres(s, p) < 60 && /church|cathedral|kathedra|kerk\b/i.test(s.name))) || seed.find((s) => metres(s, p) < 150 && (similarity(s.name, p.name) >= 0.6 || (x.en && similarity(s.name, x.en) >= 0.6) || norm(s.name) === norm(p.name)));
  if (same) { report.known++; same.links = Math.max(same.links || 0, x.links); if (x.faith) { same.tags = { ...same.tags, faith: x.faith }; if (!same.cats.includes("worship")) same.cats.push("worship"); } if (!same.website && website) same.website = website; continue; }
  seed.push(p); report.added++;
}
fs.writeFileSync("src/seed.json", "[\n" + seed.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");
console.log(report, "total", seed.length, "worship", seed.filter((p) => p.cats.includes("worship")).length);
