// Finds the best-known places for areas in Belgium that are still empty (Julie, 1 Jan 2027: leave everything outside Belgium as it is). Source: Wikidata (CC0), ranked by the number of Wikipedia
// language editions. Writes data/fill.json; merge-fill adds them to src/seed.json. Real local names only.
import fs from "node:fs";
import { inEuOrUk } from "../src/rules.js";
// name, lng, lat, language of the local names, places to keep
const T = `Antwerp 4.405 51.2185 nl 16|Ghent 3.7225 51.05 nl 14|Mechelen 4.479 51.028 nl 8|Brussels 4.3545 50.846 fr 18|Bruges 3.2247 51.2093 nl 12|Leuven 4.7005 50.8798 nl 9|Ostend 2.92 51.23 nl 7|Hasselt 5.3378 50.9307 nl 6|Genk 5.5 50.965 nl 4|Kortrijk 3.2649 50.828 nl 6|Ypres 2.8836 50.8503 nl 6|Aalst 4.0355 50.9378 nl 4|Lier 4.5704 51.1313 nl 5|Turnhout 4.9447 51.3225 nl 4|Sint-Niklaas 4.1437 51.1651 nl 4|Dendermonde 4.1014 51.0283 nl 4|Oudenaarde 3.6053 50.8459 nl 4|Roeselare 3.1227 50.9446 nl 3|Tongeren 5.4648 50.7805 nl 5|Sint-Truiden 5.1865 50.8169 nl 3|Mol 5.1155 51.1913 nl 3|Geel 4.99 51.1622 nl 3|Liege 5.5797 50.6451 fr 9|Namur 4.8675 50.4669 fr 6|Mons 3.9514 50.4542 fr 6|Charleroi 4.4446 50.4108 fr 5|Tournai 3.3881 50.6056 fr 5|Dinant 4.9122 50.2607 fr 4|Waterloo 4.3997 50.6803 fr 4`.split(/[|\n]/).map((l) => { const [n, x, y, lang, keep] = l.split(" "); return { n: n.replace("_", " "), x: +x, y: +y, lang, keep: +keep }; });
const KIND = [
  [/mosque|synagogue|school|universit|yeshiva|prison|embassy|hotel|company|event|battle|street|district|quarter|neighbo|administrative|municipality|archaeological culture|metro station|former|destroyed|lost|hill|river|organi[sz]ation|government agency|ministry/, null],
  [/zoo|aquarium/, "zoo"], [/museum|art gallery/, "museum"], [/airport/, "airport"], [/railway station|train station|central station/, "train"], [/stadium|arena|velodrome/, "sport"], [/opera|theat|concert|philharmon/, "concert"], [/cemetery/, "cemetery"], [/librar/, "library"],
  [/shopping|department store/, "mall"], [/market/, "market"], [/park|garden|arboretum/, "park"], [/fortress|fort\b|citadel/, "fort"],
  [/cathedral|basilica|church|abbey|castle|palace|tower|statue|monument|memorial|bridge|town hall|city hall|square|fountain|belfry|gate|arch|sculpture|ferris|skyscraper|landmark|tourist|amphitheat|temple|building|beguinage|windmill|lighthouse/, "monument"],
];
const CAP = { monument: 0.5, museum: 0.3, park: 0.2, fort: 0.15, zoo: 0.1, train: 0.1, airport: 0.1, sport: 0.1, concert: 0.15, cemetery: 0.08, library: 0.1, mall: 0.1, market: 0.1 };
const out = []; fs.mkdirSync("data/wd", { recursive: true });
for (const c of T) {
  const f = `data/wd/${c.n}.json`;
  for (let t = 1; !fs.existsSync(f); t++) {
    const km = c.keep >= 14 ? 9 : 6, min = c.keep >= 10 ? 14 : c.keep >= 6 ? 6 : 3;
    const q = `SELECT ?i ?links (SAMPLE(?c) AS ?at) (SAMPLE(?l) AS ?local) (SAMPLE(?e) AS ?en) (GROUP_CONCAT(DISTINCT ?tl;separator="|") AS ?types) (SAMPLE(?w) AS ?web) WHERE { SERVICE wikibase:around { ?i wdt:P625 ?c. bd:serviceParam wikibase:center "Point(${c.x} ${c.y})"^^geo:wktLiteral; wikibase:radius "${km}". } ?i wikibase:sitelinks ?links. FILTER(?links >= ${min}) ?i wdt:P31 ?t. ?t rdfs:label ?tl. FILTER(LANG(?tl)="en") FILTER NOT EXISTS { ?i wdt:P576 ?gone } OPTIONAL { ?i rdfs:label ?l. FILTER(LANG(?l)="${c.lang}") } OPTIONAL { ?i rdfs:label ?e. FILTER(LANG(?e)="en") } OPTIONAL { ?i wdt:P856 ?w } } GROUP BY ?i ?links ORDER BY DESC(?links) LIMIT 400`;
    try {
      const r = await fetch("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), { headers: { "user-agent": "place-map-build/1.0", accept: "application/sparql-results+json" }, signal: AbortSignal.timeout(65_000) });
      if (!r.ok) throw new Error(r.status); fs.writeFileSync(f, JSON.stringify((await r.json()).results.bindings)); await new Promise((x) => setTimeout(x, 1200));
    } catch (e) { console.log(c.n, "again:", e.message); if (t > 5) throw e; await new Promise((x) => setTimeout(x, t * 12_000)); }
  }
  const used = {}; let n = 0;
  for (const b of JSON.parse(fs.readFileSync(f))) {
    if (n >= c.keep) break;
    const types = b.types.value.toLowerCase(), hit = KIND.find(([re]) => re.test(types)); if (!hit?.[1]) continue;
    const cat = hit[1], name = (b.local || b.en)?.value, [lng, lat] = b.at.value.match(/-?[\d.]+/g).map(Number);
    if (!name || !inEuOrUk(lat, lng) || (used[cat] || 0) >= Math.max(1, Math.round(CAP[cat] * c.keep))) continue;
    used[cat] = (used[cat] || 0) + 1; n++;
    out.push({ name, en: b.en?.value, cats: [cat], lat: +lat.toFixed(5), lng: +lng.toFixed(5), website: b.web?.value || "", types, links: +b.links.value, city: c.n });
  }
  console.log(c.n, n);
}
fs.writeFileSync("data/fill.json", JSON.stringify(out, null, 1)); console.log("total", out.length);
