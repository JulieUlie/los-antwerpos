// Well-known houses of worship of every faith, as sights: each has a Wikipedia article of its own. Source: Wikidata (CC0).
// Only public landmarks: no schools, no community buildings, nothing from the private lists. Writes data/worship.json.
import fs from "node:fs";
import { inEuOrUk } from "../src/rules.js";
const src = fs.readFileSync("scripts/fill-gaps.mjs", "utf8").match(/const T = `([\s\S]*?)`/)[1];
const T = src.split(/[|\n]/).map((l) => { const [n, x, y, lang, keep] = l.split(" "); return { n: n.replace("_", " "), x: +x, y: +y, lang, keep: +keep }; });
const FAITH = [[/synagogue/, "synagogue"], [/mosque/, "mosque"], [/hindu temple|jain|mandir|gurdwara|sikh/, "temple"], [/buddhist|pagoda/, "pagoda"], [/orthodox/, "orthodox"], [/cathedral|minster/, "cathedral"], [/church|basilica|chapel|abbey/, "church"]];
const out = []; fs.mkdirSync("data/ww", { recursive: true });
for (const c of T) {
  const f = `data/ww/${c.n}.json`;
  for (let t = 1; !fs.existsSync(f); t++) {
    const q = `SELECT ?i ?links (SAMPLE(?c) AS ?at) (SAMPLE(?l) AS ?local) (SAMPLE(?e) AS ?en) (GROUP_CONCAT(DISTINCT ?tl;separator="|") AS ?types) (SAMPLE(?w) AS ?web) WHERE { SERVICE wikibase:around { ?i wdt:P625 ?c. bd:serviceParam wikibase:center "Point(${c.x} ${c.y})"^^geo:wktLiteral; wikibase:radius "${c.n === "Antwerp" ? 9 : 6}". } ?i wikibase:sitelinks ?links. FILTER(?links >= 1) ?i wdt:P31 ?t. ?t rdfs:label ?tl. FILTER(LANG(?tl)="en") FILTER(REGEX(?tl,"synagogue|mosque|temple|gurdwara|mandir|pagoda|cathedral|minster|church|basilica")) FILTER NOT EXISTS { ?i wdt:P576 ?gone } FILTER NOT EXISTS { ?i wdt:P3999 ?shut } OPTIONAL { ?i rdfs:label ?l. FILTER(LANG(?l)="${c.lang}") } OPTIONAL { ?i rdfs:label ?e. FILTER(LANG(?e)="en") } OPTIONAL { ?i wdt:P856 ?w } } GROUP BY ?i ?links ORDER BY DESC(?links) LIMIT 300`;
    try {
      const r = await fetch("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), { headers: { "user-agent": "place-map-build/1.0", accept: "application/sparql-results+json" }, signal: AbortSignal.timeout(65_000) });
      if (!r.ok) throw new Error(r.status); fs.writeFileSync(f, JSON.stringify((await r.json()).results.bindings)); await new Promise((x) => setTimeout(x, 1500));
    } catch (e) { console.log(c.n, "again:", e.message); if (t > 5) throw e; await new Promise((x) => setTimeout(x, t * 12_000)); }
  }
  const used = {}, max = c.n === "Antwerp" ? { church: 6, cathedral: 3, x: 2 } : c.keep >= 9 ? { church: 3, cathedral: 2, x: 2 } : { church: 1, cathedral: 1, x: 1 };
  for (const b of JSON.parse(fs.readFileSync(f))) {
    const types = b.types.value.toLowerCase(), faith = FAITH.find(([re]) => re.test(types))?.[1], name = (b.local || b.en)?.value, [lng, lat] = b.at.value.match(/-?[\d.]+/g).map(Number);
    if (!faith || !name || /destroyed|demolished|former|school|ruin|museum|masonic/.test(types) || !inEuOrUk(lat, lng) || (used[faith] || 0) >= (max[faith] || max.x)) continue;
    used[faith] = (used[faith] || 0) + 1; out.push({ name, cats: ["worship"], lat: +lat.toFixed(5), lng: +lng.toFixed(5), website: b.web?.value || "", faith, links: +b.links.value, city: c.n });
  }
}
fs.writeFileSync("data/worship.json", JSON.stringify(out, null, 1));
console.log(out.length, out.filter((x) => x.city === "Antwerp").map((x) => `${x.faith}: ${x.name}`));
