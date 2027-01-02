// Collects missing details (address, website, hours, phone, wheelchair, English and French name) for the places in src/seed.json from open data of the
// governments and from Wikidata. Changes nothing itself: it writes a list per place id (index + 1) with the source of every detail. Only empty fields are filled.
//
//   node scripts/open-data/9-details-cities.mjs collect   ask the sources; repeat until it says "complete" (stops by itself after 50 seconds, answers are kept in CACHE)
//   node scripts/open-data/9-details-cities.mjs check     measure on places whose address is known how often a looked up house number is right
//   node scripts/open-data/9-details-cities.mjs           write the result (OUT) from the kept answers
//   CACHE=folder OUT=file change the paths. Empty CACHE to ask everything again.
//
// Sources and licences (checked 1 Jan 2027):
//   Wikidata                                    CC0
//   Adressenregister Vlaanderen (WFS)           Modellicentie Gratis Hergebruik v1.0, name the source
//   UrbIS addresses, Brussels (WFS)             CC0
//   POI service Vlaanderen (hotels, hospitals)  Modellicentie Gratis Hergebruik v1.0, stated per record and checked per record
//   Toerisme Vlaanderen (SPARQL)                Modellicentie Gratis Hergebruik v1.0, "Bron: Toerisme Vlaanderen"
//   data.stad.gent                              Modellicentie Gratis Hergebruik, per data set
//   opendata.brussels.be                        CC BY 4.0 or CC0, per data set
// Not used: the map server of the city of Antwerp (the text of its licence could not be opened), Mechelen (no portal), Google links inside the Brussels data.
//
// Rules: a detail counts only for the same place: same name within 100 m, a nearly equal name within 60 m, or the Wikidata number that OpenStreetMap gives for it.
// A house number from an address register only for places inside a building, when the nearest number is clearly nearer than the next one (see check).
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createHash } from "node:crypto"; import { fileURLToPath } from "node:url";
import { inZone, LAND } from "../../site/js/zone.js";
const APP = fileURLToPath(new URL("../../", import.meta.url)), MODE = process.argv[2] || "write", T0 = Date.now();
const CACHE = process.env.CACHE || path.join(os.tmpdir(), "details-cities"), OUT = process.env.OUT || path.join(CACHE, "details-b.json"); fs.mkdirSync(CACHE, { recursive: true });
const seed = JSON.parse(fs.readFileSync(APP + "src/seed.json", "utf8")).map((p, i) => ({ ...p, id: i + 1, tags: p.tags || {} })).filter((p) => p.status !== "removed" && inZone(p));
const metres = (a, b) => Math.hypot((a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180), (a.lat - b.lat) * 111200);

// ---- asking: one at a time, at most 3 a second, every answer kept -------------------------------------------------------------------------------------
let last = 0, asked = 0, missing = 0;
async function ask(url, form, accept = "application/json") {
  const f = path.join(CACHE, createHash("sha1").update(url + "|" + JSON.stringify(form || "")).digest("hex") + ".json");
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  if (MODE !== "collect") { missing++; return null; }
  if (Date.now() - T0 > 50_000) { console.log("asked", asked, "- not complete, run again"); process.exit(0); }
  for (let t = 1; ; t++) {
    await new Promise((r) => setTimeout(r, Math.max(0, last + 340 - Date.now()))); last = Date.now(); asked++; fs.appendFileSync(path.join(CACHE, "requests.log"), new URL(url).host + "\n");
    try {
      const r = await fetch(url, { method: form ? "POST" : "GET", body: form ? new URLSearchParams(form) : undefined, headers: { "user-agent": "place-map-build/1.0", accept }, signal: AbortSignal.timeout(40_000) });
      if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 200)); const j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); return j;
    } catch (e) { console.log(new URL(url).host, e.message); if (t >= 2) { console.log("stopped"); process.exit(1); } await new Promise((r) => setTimeout(r, 6000)); }
  }
}

// ---- names and values ---------------------------------------------------------------------------------------------------------------------------------
const flat = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/['’`´.]/g, "").replace(/&|\+/g, " en ").replace(/\b(sint|saint|sainte|st|ste)\b/g, "st").replace(/[^a-z0-9]+/g, " ").trim();
const SOFT = new Set("de het een den der van voor en et and the le la les l d du des of in te aan op a au aux antwerpen antwerp anvers gent ghent gand brussel brussels bruxelles mechelen malines hotel restaurant cafe bar brasserie bvba vzw asbl nv".split(" "));
const core = (s) => { const w = flat(s).split(" ").filter((x) => x && !SOFT.has(x)); return w.sort().join(" "); };
/** 2 = the same name, 1 = the same apart from small words and the city, 0 = another name. */
const alike = (as, bs) => { let r = 0; for (const a of as) for (const b of bs) { if (!a || !b) continue; if (flat(a) === flat(b) && flat(a).length > 2) return 2; const x = core(a); if (x.length > 3 && x === core(b)) r = 1; } return r; };
const names = (p) => [p.name, p.tags.name_en, p.tags.name_fr];
const phone = (s) => { if (!s) return; let d = String(s).split(/[;/,]| of | ou /)[0].replace(/\(0\)/g, "").replace(/[^\d+]/g, ""); if (d.startsWith("00")) d = "+" + d.slice(2); if (/^0\d{8,9}$/.test(d)) d = "+32" + d.slice(1); if (/^32\d{8,9}$/.test(d)) d = "+" + d; return /^\+32[1-9]\d{7,8}$/.test(d) ? d : undefined; };
const site = (s) => { if (!s) return; s = s.trim(); if (!/^https?:/i.test(s)) s = "https://" + s; try { const u = new URL(s); return /\.[a-z]{2,}$/i.test(u.hostname) && !/facebook|instagram|twitter|x\.com$|tiktok|google|goo\.gl|youtube|wikipedia|tripadvisor|booking\.com|linktr|bit\.ly|visit\.(gent|brussels|antwerpen)/i.test(u.hostname) ? u.href : undefined; } catch { return; } };
const cap = (s) => s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/(?!^)\b(De|Het|Van|Der|Den|Du|La|Le|Les|Des|D|L|Aux|Au|Et|En)\b/g, (m) => m.toLowerCase());
const addr = (street, no, zip, town) => { street = String([street].flat()[0] || "").trim().replace(/[\s,]+$/, ""); no = String([no].flat()[0] ?? "").trim().replace(/\s*-\s*/g, "-"); if (!street || /\d{4}/.test(street) || !/^\d{1,4}\s?[a-z]?([-/]\d{1,4}[a-z]?)?$/i.test(no) || +no === 0 || !/^\d{4}$/.test(String(zip)) || !town) return; if (street === street.toUpperCase()) street = cap(street); return `${street[0].toUpperCase() + street.slice(1)} ${no}, ${zip} ${town}`; };
/** "Rue de la Loi, 19", "19, Rue de la Loi", "18 Vliegtuiglaan" or "Onderbergen 6" to street and number. */
const split = (s) => { s = (s || "").replace(/\s+/g, " ").trim(); let m = s.match(/^(\d{1,4}\s?[a-zA-Z]?(?:\s?[-/]\s?\d{1,4}[a-zA-Z]?)?),?\s+(\D{4,})$/); if (m) return [m[2], m[1]]; m = s.match(/^(\D{4,}?),?\s+(\d{1,4}\s?[a-zA-Z]?(?:\s?[-/]\s?\d{1,4}[a-zA-Z]?)?)$/); return m ? [m[1], m[2]] : []; };
const TOWN = { 1000: "Bruxelles", 1020: "Bruxelles", 1030: "Schaerbeek", 1040: "Etterbeek", 1050: "Ixelles", 1060: "Saint-Gilles", 1070: "Anderlecht", 1080: "Molenbeek-Saint-Jean", 1081: "Koekelberg", 1082: "Berchem-Sainte-Agathe", 1083: "Ganshoren", 1090: "Jette", 1120: "Bruxelles", 1130: "Bruxelles", 1140: "Evere", 1150: "Woluwe-Saint-Pierre", 1160: "Auderghem", 1170: "Watermael-Boitsfort", 1180: "Uccle", 1190: "Forest", 1200: "Woluwe-Saint-Lambert", 1210: "Saint-Josse-ten-Noode" };
const DAY = { mon: "Mo", tue: "Tu", wed: "We", thu: "Th", fri: "Fr", sat: "Sa", sun: "Su", maandag: "Mo", dinsdag: "Tu", woensdag: "We", donderdag: "Th", vrijdag: "Fr", zaterdag: "Sa", zondag: "Su" }, WEEK = Object.values(DAY).slice(0, 7);
const clock = (s) => { const m = String(s).match(/^(\d{1,2})(?:[:hu.](\d{2}))?/); return m ? m[1].padStart(2, "0") + ":" + (m[2] || "00") : null; };
const days = (s) => { const d = [...new Set((s.toLowerCase().match(/maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag/g) || []).map((x) => DAY[x]))].sort((a, b) => WEEK.indexOf(a) - WEEK.indexOf(b)); return d.join(","); };

// ---- sources: lists of { names, lat, lng, address, website, phone, hours, wheelchair, name_en, name_fr, kind, src } ---------------------------------------
const found = [];
async function ods(host, set, fields, use) { for (let o = 0; ; o += 100) { const j = await ask(`https://${host}/api/explore/v2.1/catalog/datasets/${set}/records?limit=100&offset=${o}&select=${encodeURIComponent(fields)}&order_by=${encodeURIComponent(fields.split(",")[0])}`); if (!j) return; for (const r of j.results) { const x = use(r); if (x?.at?.lat) found.push({ ...x, lat: x.at.lat, lng: x.at.lon, src: `${host} ${set}` }); } if (o + 100 >= Math.min(j.total_count, 10000)) return; } }
const B = "opendata.brussels.be", G = "data.stad.gent";
const bru = (fr, zip) => addr(...split(fr), zip, TOWN[zip]), gent = (street, no, zip) => addr(street, no, zip, "Gent");
async function cities() {
  await ods(B, "lieux_culturels_touristiques_evenementiels_visitbrussels_vbx", "id,translations_fr_name,translations_nl_name,translations_fr_address_line1,translations_fr_address_zip,translations_fr_phone_contact,translations_fr_website,pmr_en,add_geo_point_2", (r) => ({ names: [r.translations_fr_name, r.translations_nl_name], name_fr: r.translations_fr_name, address: bru(r.translations_fr_address_line1, r.translations_fr_address_zip), phone: phone(r.translations_fr_phone_contact), website: site(r.translations_fr_website), wheelchair: { "PRM accessible": "yes", "Not PRM accessible": "no" }[r.pmr_en], at: r.add_geo_point_2 }));
  await ods(B, "commerces-recenses-par-hubbrussels-vbx", "objectid,name_fr,address_fr,postalcode,geo_point_2d", (r) => ({ names: [r.name_fr], address: bru(r.address_fr, r.postalcode), at: r.geo_point_2d }));
  await ods(B, "bruxelles_bureaux_de_police", "id,src_name_fr,src_name_nl,address_fr,postalcode,src_url_nl,geo_point", (r) => ({ kind: "police", names: [r.src_name_fr, r.src_name_nl], address: bru(r.address_fr, r.postalcode), website: site(r.src_url_nl), at: r.geo_point }));
  await ods(B, "theatres", "name_fr,name_nl,address_fr,postalcode,url_fr,geo_point_2d", (r) => ({ kind: "theatre", names: [r.name_fr, r.name_nl], address: bru(r.address_fr, r.postalcode), website: site(r.url_fr), at: r.geo_point_2d }));
  await ods(B, "salles-de-cinema-et-autres-lieux-de-projection", "name_fr,address_fr,postalcode,url_fr,category_en,geo_point_2d", (r) => ({ names: [r.name_fr], address: bru(r.address_fr, r.postalcode), website: site(r.url_fr), at: r.geo_point_2d }));
  await ods(B, "infrastructures-sportives-gerees-par-la-ville-de-bruxelles", "name_fr,name_nl,address_fr,postalcode,phone,url_fr,geo_point_2d", (r) => ({ kind: /piscine/i.test(r.name_fr) ? "pool" : undefined, names: [r.name_fr, r.name_nl], address: bru(r.address_fr, r.postalcode), website: site(r.url_fr), phone: phone(r.phone), at: r.geo_point_2d }));
  for (const s of ["francophones", "neerlandophones"]) await ods(B, `bibliotheques_publiques_${s}_vbx`, "name_fr,name_nl,address_fr,postalcode,phone,url_fr,geo_point_2d", (r) => ({ kind: "library", names: [r.name_fr, r.name_nl], address: bru(r.address_fr, r.postalcode), website: site(r.url_fr), phone: phone(r.phone), at: r.geo_point_2d }));
  await ods(B, "pharmacies0", "id_shop,nom,rue,numero,code_postal,coordonnee_geographiques", (r) => ({ names: [r.nom], address: addr(r.rue, r.numero, r.code_postal, TOWN[r.code_postal]), at: r.coordonnee_geographiques }));
  await ods(B, "bruxelles_parkings_publics", "name_fr,name_nl,adressee,contact_phone,geo_point_2d", (r) => { const m = (r.adressee || "").match(/^(.*?) - (\d{4})/); return { names: [r.name_fr, r.name_nl, "Parking " + r.name_fr], address: m ? bru(m[1], m[2]) : undefined, phone: phone(r.contact_phone), at: r.geo_point_2d }; });
  await ods(B, "centres-culturels-francophones-et-neerlandophones-vbx", "name_fr,name_nl,address_fr,postalcode,url_fr,geo_point_2d", (r) => ({ names: [r.name_fr, r.name_nl], address: bru(r.address_fr, r.postalcode), website: site(r.url_fr), at: r.geo_point_2d }));
  await ods(B, "toilettes-urinoirs-publics-openbare-toiletten-urinoirs-vbx", "ref_id,type_fr,building_name_fr,address_modified_fr,postal_code,prm_fr,geo_point_2d", (r) => ({ kind: "restroom", names: [r.building_name_fr], address: bru(r.address_modified_fr, r.postal_code), wheelchair: r.prm_fr === "PMR" ? "yes" : undefined, at: r.geo_point_2d }));
  await ods(B, "marches-alimentaires-region-bruxelloise", "name_fr,name_nl,street_source_fr,number_box_source,postalcode_source,openingdays_nl,openinghours_nl,internet_link_nl,coordonnees_geographiques", (r) => { const h = (r.openinghours_nl || "").match(/^(\d\d:\d\d):\d\d - (\d\d:\d\d):\d\d$/), d = days(r.openingdays_nl || ""); return { kind: "market", names: [r.name_fr, r.name_nl, r.street_source_fr], name_fr: r.name_fr, hours: h && d ? `${d} ${h[1]}-${h[2]}` : undefined, website: site(r.internet_link_nl), at: r.coordonnees_geographiques }; });
  await ods(B, "marches-plein-air-vbx", "id,nom,naam,openingsuren,coordonnees_geographiques", (r) => { const parts = (r.openingsuren || "").split(";").map((x) => { const [d, h] = x.split("/"), t = (h || "").trim().match(/^(\d{1,2}[u:.]?\d{0,2}) ?- ?(\d{1,2}[u:.]?\d{0,2})$/); return t && /^\s*(maan|dins|woens|donder|vrij|zater|zon)dag\s*$/i.test(d) ? `${days(d)} ${clock(t[1])}-${clock(t[2])}` : null; }); return { kind: "market", names: [r.nom, r.naam], name_fr: r.nom, hours: parts.length && parts.every(Boolean) ? parts.join("; ") : undefined, at: r.coordonnees_geographiques }; });
  await ods(B, "parcs_et_jardins_publics", "name_fr,name_nl,geo_coord_wgs84", (r) => ({ names: [r.name_fr, r.name_nl], name_fr: r.name_fr, at: r.geo_coord_wgs84 }));
  await ods(B, "parcours_street_art", "id,name_fr,name_nl,name_en,geo_point_2d", (r) => ({ names: [r.name_fr, r.name_nl, r.name_en], name_en: r.name_en, name_fr: r.name_fr, at: r.geo_point_2d }));
  await ods(B, "patrimoine-artistique-de-voiries-regionales-monuments", "gid,fr_name,du_name,geo_point_2d", (r) => ({ names: [r.fr_name, (r.du_name || "").replace("*", "")], name_fr: r.fr_name, at: r.geo_point_2d }));
  await ods(G, "toeristische-attracties-visit-gent", "poi,name_nl,name_en,name_fr,address,postal,geo", (r) => ({ names: [r.name_nl, r.name_en, r.name_fr], name_en: r.name_en, name_fr: r.name_fr, address: gent(...split(r.address), r.postal), noPoint: !(r.geo?.lat > 50.9), at: r.geo?.lat > 50.9 ? r.geo : { lat: 51.05, lon: 3.72 } }));
  await ods(G, "points-of-interest-poi-stam-gent", "objectid,name_nl,name_en,name_fr,geo_point_2d", (r) => ({ names: [r.name_nl, r.name_en, r.name_fr], name_en: r.name_en, name_fr: r.name_fr, at: r.geo_point_2d }));
  await ods(G, "gent-kunst-op-straat", "kunstwerk,naam_nl,webpagina,location", (r) => ({ names: [r.naam_nl], website: site(r.webpagina), at: r.location }));
  await ods(G, "sportaccommodaties-gent", "naam,ligging,geo_point_2d", (r) => { const m = (r.ligging || "").match(/^(.*?), (\d{4})/); return { names: [r.naam], address: m ? gent(...split(m[1]), m[2]) : undefined, at: r.geo_point_2d }; });
  await ods(G, "locaties-openbare-parkings-gent", "naam,straatnaam,huisnr,geo_point_2d", (r) => ({ names: [r.naam, "Parking " + r.naam], address: gent(r.straatnaam, r.huisnr, "9000"), at: r.geo_point_2d }));
  for (const s of ["locaties-open-huizen-gent", "locaties-lokale-dienstencentra-ocmw-gent", "locaties-dienstencentra"]) await ods(G, s, "objectid,naam,roepnaam,straatnaam,huisnummer,postcode,geo_point_2d", (r) => ({ names: [r.naam, r.roepnaam], address: gent(r.straatnaam, r.huisnummer, r.postcode), at: r.geo_point_2d }));
  // these two have no coordinates: only used when the name is the only one in Ghent and the street is the nearest one in the register
  for (const s of ["koop-lokaal-horeca", "koop-lokaal-winkels"]) await ods(G, s, "naam,adres,postcode,telefoonnummer,link", (r) => ({ names: [r.naam], noPoint: true, address: gent(...split(r.adres), r.postcode), phone: phone(r.telefoonnummer), website: site(r.link), at: { lat: 51.05, lon: 3.72 } }));
}
/** Hotels, hostels and hospitals. Holiday homes and B&Bs stay out: those are often somebody's house. */
async function flanders() {
  for (const [n, x, y, km] of LAND) {
    const dx = km / 70, dy = km / 111.2, box = [x - dx, y - dy, x + dx, y + dy].map((v) => v.toFixed(4));
    const j = await ask("https://geo.api.vlaanderen.be/POI/wfs", { service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "POI:POI", outputFormat: "application/json", srsName: "EPSG:4326", count: "5000", cql_filter: `POITYPE IN ('Hotel','Hostel','Jeugdverblijf','Camping','Camperterrein','Algemeen ziekenhuis','Psychiatrisch ziekenhuis','Lokaal dienstencentrum') AND BBOX(SHAPE,${box},'EPSG:4326')` });
    for (const f of j?.features || []) { const p = f.properties; if (p.LICTYPE !== "Modellicentie_Gratis_Hergebruik") continue; found.push({ names: [p.NAAM, p.ALTNAAM], kind2: p.POITYPE, address: addr(p.STRAAT, p.HUISNUMMER, p.POSTCODE, TOWN[p.POSTCODE] || p.GEMEENTE), phone: phone(p.TELEFOON), website: /zorg|departement|toerisme|vlaanderen\.be/i.test(p.LINK1 || "") ? undefined : site(p.LINK1), lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], src: "POI service Vlaanderen, " + (p.AUTEUR || p.POITYPE) }); }
  }
  const q = `PREFIX s: <http://schema.org/> PREFIX l: <http://www.w3.org/ns/locn#> PREFIX g: <http://www.w3.org/2003/01/geo/wgs84_pos#> PREFIX f: <http://xmlns.com/foaf/0.1/> SELECT ?a ?name ?lat ?lng ?street ?no ?zip ?town ?tel ?url ?page WHERE { ?a a s:TouristAttraction ; s:name ?name ; l:geometry ?p . ?p g:lat ?lat ; g:long ?lng . OPTIONAL { ?a l:address ?d . ?d l:thoroughfare ?street ; <https://data.vlaanderen.be/ns/adres#Adresvoorstelling.huisnummer> ?no ; l:postCode ?zip ; <https://data.vlaanderen.be/ns/adres#gemeentenaam> ?town } OPTIONAL { ?a s:contactPoint ?c . OPTIONAL { ?c s:telephone ?tel } OPTIONAL { ?c s:url ?url } OPTIONAL { ?c f:page ?page } } FILTER NOT EXISTS { ?a <http://www.w3.org/ns/prov#invalidatedAtTime> ?gone } }`;
  const j = await ask("https://linked.toerismevlaanderen.be/sparql?query=" + encodeURIComponent(q), null, "application/sparql-results+json"), all = new Map();
  for (const b of j?.results.bindings || []) { const v = (k) => b[k]?.value, x = all.get(v("a")) || { names: [], src: "Toerisme Vlaanderen" }; all.set(v("a"), x); x.names.push(v("name")); x.lat = +v("lat"); x.lng = +v("lng"); x.address ||= addr(v("street"), v("no"), v("zip"), v("town")); x.phone ||= phone((v("tel") || "").replace("tel:", "")); x.website ||= site(v("page") || v("url")); }
  found.push(...[...all.values()].filter(inZone));
}

// ---- Wikidata -------------------------------------------------------------------------------------------------------------------------------------------
const byQ = new Map(); // place id -> Wikidata number
async function wikidata() {
  const want = new Map(seed.filter((p) => p.osm).map((p) => [p.osm, p])), osm = APP + "data/open/osm.jsonl", f = path.join(CACHE, "osm-wikidata.json");
  if (!fs.existsSync(f)) { const o = {}; for (const l of fs.readFileSync(osm, "utf8").split("\n")) if (l.includes('"wikidata"')) { const e = JSON.parse(l); if (/^Q\d+$/.test(e.tags.wikidata || "")) o[`${e.type}/${e.id}`] = e.tags.wikidata; } fs.writeFileSync(f, JSON.stringify(o)); }
  const Q = JSON.parse(fs.readFileSync(f, "utf8")); for (const [k, p] of want) if (Q[k]) byQ.set(p.id, Q[k]);
  const near = [], grid = new Map(), key = (x, y) => Math.floor(x / 0.0016) + "_" + Math.floor(y / 0.001); for (const p of seed) { const k = key(p.lng, p.lat); grid.get(k)?.push(p) ?? grid.set(k, [p]); }
  for (const [, x, y, km] of LAND) for (let i = -km; i < km; i += 3) for (let j = -km; j < km; j += 3) {
    const a = [x + i / 70, y + j / 111.2], b = [a[0] + 3 / 70, a[1] + 3 / 111.2]; if (!seed.some((p) => p.lng >= a[0] && p.lng < b[0] && p.lat >= a[1] && p.lat < b[1])) continue;
    const q = `SELECT ?i ?c ?nl ?fr ?en WHERE { SERVICE wikibase:box { ?i wdt:P625 ?c. bd:serviceParam wikibase:cornerWest "Point(${a[0].toFixed(5)} ${a[1].toFixed(5)})"^^geo:wktLiteral. bd:serviceParam wikibase:cornerEast "Point(${b[0].toFixed(5)} ${b[1].toFixed(5)})"^^geo:wktLiteral. } OPTIONAL { ?i rdfs:label ?nl. FILTER(LANG(?nl)="nl") } OPTIONAL { ?i rdfs:label ?fr. FILTER(LANG(?fr)="fr") } OPTIONAL { ?i rdfs:label ?en. FILTER(LANG(?en)="en") } }`;
    for (const r of (await ask("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), null, "application/sparql-results+json"))?.results.bindings || []) { const m = r.c.value.match(/Point\((\S+) (\S+)\)/); if (m) near.push({ q: r.i.value.split("/").pop(), lng: +m[1], lat: +m[2], names: [r.nl?.value, r.fr?.value, r.en?.value] }); }
  }
  const best = new Map();
  for (const w of near) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of grid.get(key(w.lng + dx * 0.0016, w.lat + dy * 0.001)) || []) { if (byQ.has(p.id)) continue; const d = metres(p, w), a = alike(names(p), w.names); if (a && d <= (a === 2 ? 100 : 60)) { const l = best.get(p.id) || []; if (!l.some((z) => z.q === w.q)) l.push({ q: w.q, d, a }); best.set(p.id, l); } }
  const loose = new Map(); for (const [id, l] of best) { l.sort((x, y) => y.a - x.a || x.d - y.d); loose.set(id, l.map((x) => x.q).slice(0, 3)); }
  const all = [...new Set([...byQ.values(), ...[...loose.values()].flat()])].sort(), E = new Map();
  for (let i = 0; i < all.length; i += 50) { const j = await ask("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels%7Cclaims&languages=nl%7Cen%7Cfr&ids=" + all.slice(i, i + 50).join("%7C")); for (const e of Object.values(j?.entities || {})) E.set(e.id, e); }
  const types = [...new Set([...E.values()].flatMap((e) => (e.claims?.P31 || []).map((c) => c.mainsnak.datavalue?.value.id)).filter(Boolean))].sort(), TN = new Map();
  for (let i = 0; i < types.length; i += 50) { const j = await ask("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=en&ids=" + types.slice(i, i + 50).join("%7C")); for (const e of Object.values(j?.entities || {})) TN.set(e.id, e.labels?.en?.value || ""); }
  const val = (e, P) => { const l = (e.claims?.[P] || []).filter((c) => c.rank !== "deprecated" && c.mainsnak.datavalue && !c.qualifiers?.P582); return (l.find((c) => c.rank === "preferred") || l[0])?.mainsnak.datavalue.value; };
  const text = (v) => (typeof v === "string" ? v : v?.text), by = new Map(seed.map((p) => [p.id, p]));
  for (const [id, qs] of [...[...byQ].map(([k, v]) => [k, [v]]), ...loose]) {
    const p = by.get(id), exact = byQ.has(id), fit = qs.map((q) => E.get(q)).filter((e) => { if (!e || e.claims?.P576 || e.claims?.P3999) return false; const t = (e.claims?.P31 || []).map((c) => TN.get(c.mainsnak.datavalue?.value.id) || "").join("|"); if (/human\b|film|event|taxon|family name|chain|brand|franchise/.test(t) && !/building|museum|monument|theat/.test(t)) return false; if (exact) return true; return !(/station|stop\b/.test(t) && !["train", "police", "fire", "fuel"].some((c) => p.cats.includes(c))) && !(/street|road|neighbo|municipality|quarter/.test(t) && !p.cats.includes("quarter")) && !/artwork|painting|organi[sz]ation$/.test(t.replace(/\|.*/, "")) || (/sculpture|statue|artwork|mural/.test(t) && ["statue", "memorial", "monument", "streetart", "fountain"].some((c) => p.cats.includes(c))); });
    if (!fit.length || (!exact && fit.length > 1)) continue; const e = fit[0], c = val(e, "P625"); if (c && metres(p, { lat: c.latitude, lng: c.longitude }) > (exact ? 400 : 100)) continue;
    const a = (text(val(e, "P6375")) || "").match(/^(.*?),? (\d{1,4}[a-zA-Z]?(?:[-/]\d{1,4})?)(?:, (?:B-?)?(\d{4}) (.+))?$/), zip = a?.[3] || val(e, "P281");
    found.push({ only: id, lat: p.lat, lng: p.lng, names: [], src: "Wikidata " + e.id, website: site(val(e, "P856")), phone: phone(val(e, "P1329")), address: a ? addr(a[1], a[2], zip, TOWN[zip] || a[4]) : undefined, name_en: e.labels?.en?.value, name_fr: e.labels?.fr?.value, exact });
  }
}

// ---- address registers ---------------------------------------------------------------------------------------------------------------------------------
const TILE = [0.0096, 0.006], points = new Map(); // tile -> addresses
const tile = (x, y) => Math.floor(x / TILE[0]) + "_" + Math.floor(y / TILE[1]), cell = (x, y) => Math.floor(x / 0.0008) + "_" + Math.floor(y / 0.0005);
const OPEN = new Set("statue memorial park nature garden play dogs bikeshare bookbox restroom streetart viewpoint fountain skatepark football tennis marina fishing ferry quarter charging cemetery parking market atm monument fort info train airport fuel zoo".split(" ")); // things in the open air, without a door of their own
const indoors = (p) => !p.cats.some((c) => OPEN.has(c)) && !/fitness_station|pitch|park/.test(p.tags.leisure || "");
const tiles = (list) => [...new Set(list.map((p) => tile(p.lng, p.lat)))].sort();
async function addresses(list) {
  for (const t of tiles(list)) {
    const [i, j] = t.split("_").map(Number), box = [i * TILE[0] - 0.0005, j * TILE[1] - 0.0003, (i + 1) * TILE[0] + 0.0005, (j + 1) * TILE[1] + 0.0003].map((v) => v.toFixed(5)).join(","), mid = { lat: (j + 0.5) * TILE[1] };
    if (mid.lat > 50.75 && mid.lat < 50.925 && i * TILE[0] > 4.22 && i * TILE[0] < 4.5) for (let o = 0; ; o += 5000) { const r = await ask("https://geoservices-vector.irisnet.be/geoserver/urbisvector/ows", { service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "urbisvector:AddressNumbers", outputFormat: "application/json", srsName: "EPSG:4326", propertyName: "STRNAMEFRE,POLICENUM,ZIPCODE,MUNNAMEFRE,geom", sortBy: "INSPIRE_ID", startIndex: String(o), count: "5000", cql_filter: `BBOX(geom,${box},'EPSG:4326')` }); for (const f of r?.features || []) put(f, f.properties.STRNAMEFRE, f.properties.POLICENUM, f.properties.ZIPCODE, TOWN[f.properties.ZIPCODE] || f.properties.MUNNAMEFRE, "UrbIS"); if (!(r?.features.length >= 5000)) break; }
    for (let o = 0; ; o += 10000) { const r = await ask("https://geo.api.vlaanderen.be/Adressenregister/wfs", { service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "Adressenregister:Adres", outputFormat: "application/json", srsName: "EPSG:4326", propertyName: "AdresPositie,Straatnaam,Huisnummer,PostinfoObjectId,Gemeentenaam", startIndex: String(o), count: "10000", cql_filter: `BBOX(AdresPositie,${box},'EPSG:4326') AND AdresStatus='InGebruik'` }); for (const f of r?.features || []) put(f, f.properties.Straatnaam, f.properties.Huisnummer, f.properties.PostinfoObjectId, f.properties.Gemeentenaam, "Adressenregister Vlaanderen"); if (!(r?.features.length >= 10000)) break; }
  }
}
function put(f, street, no, zip, town, src) { const [lng, lat] = f.geometry?.coordinates || [], address = addr(street, no, zip, town); if (!lng || !address) return; const k = cell(lng, lat), l = points.get(k) || []; points.set(k, l); if (!l.some((x) => x.address === address && metres(x, { lng, lat }) < 2)) l.push({ lng, lat, address, street, src }); }
function around(p) { const [i, j] = cell(p.lng, p.lat).split("_").map(Number), m = new Map(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const x of points.get(`${i + a}_${j + b}`) || []) { const d = metres(p, x); if (d < (m.get(x.address)?.d ?? 99)) m.set(x.address, { ...x, d }); } return [...m.values()].sort((a, b) => a.d - b.d); }
/** The address of the door: near, and clearly nearer than any other number. null = not certain. */
const SURE = { d: 15, ratio: 2, gap: 4 };
const door = (p, s = SURE) => { const [a, b] = around(p); return a && a.d <= s.d && (!b || (b.d >= a.d * s.ratio && b.d - a.d >= s.gap)) ? a : null; };

// ---- run ------------------------------------------------------------------------------------------------------------------------------------------------
await cities(); await flanders(); await wikidata();
const bare = seed.filter((p) => !p.address && indoors(p)), known = seed.filter((p) => p.address && indoors(p) && p.osm?.match(/^(node|way)/)); // known: to measure
await addresses(bare);
if (MODE === "collect") { console.log("asked", asked, "- complete"); process.exit(0); }
const numbers = (s) => { const m = s.match(/^(.*?) (\d+\s?[a-z]?)([-/ ].*)?(,|$)/i); return m ? [flat(m[1]).replace(/ /g, ""), m[2].toLowerCase().replace(/\s/g, "")] : null; };
if (MODE === "check") {
  const have = new Set(tiles(bare)), t = known.filter((p) => have.has(tile(p.lng, p.lat)) && numbers(p.address)); console.log("places to measure on", t.length);
  for (const s of [{ d: 15, ratio: 1, gap: 0 }, { d: 15, ratio: 1.5, gap: 2 }, { d: 15, ratio: 2, gap: 4 }, { d: 10, ratio: 2, gap: 4 }, { d: 6, ratio: 2, gap: 4 }, { d: 6, ratio: 3, gap: 5 }, { d: 3, ratio: 3, gap: 4 }, { d: 2, ratio: 3, gap: 4 }, { d: 1, ratio: 3, gap: 3 }]) for (const kind of ["node", "way"]) {
    let n = 0, full = 0, no = 0; for (const p of t) { if (!p.osm.startsWith(kind)) continue; const a = door(p, s); if (!a) continue; n++; const x = numbers(p.address), y = numbers(a.address); const num = parseInt(x[1]) === parseInt(y[1]); if (num) no++; if (num && (x[0].includes(y[0]) || y[0].includes(x[0]))) full++; }
    console.log(JSON.stringify(s), kind, "answers", n, "same number", ((no / n) * 100).toFixed(1) + "%", "and street as written", ((full / n) * 100).toFixed(1) + "%");
  } process.exit(0);
}
const out = {}, grid = new Map(), K = (x, y) => Math.floor(x / 0.0016) + "_" + Math.floor(y / 0.001); for (const p of seed) { const k = K(p.lng, p.lat); grid.get(k)?.push(p) ?? grid.set(k, [p]); }
const by = new Map(seed.map((p) => [p.id, p])), plan = new Map();
const add = (p, r, rank, d) => { const l = plan.get(p.id) || []; plan.set(p.id, l); l.push({ r, rank, d }); };
const KIND = { police: 40, theatre: 30, pool: 60, library: 30, restroom: 20, market: 0 };
for (const r of found) {
  if (r.only) { add(by.get(r.only), r, r.exact ? 3 : 2, 0); continue; }
  if (r.noPoint) { const l = seed.filter((p) => p.lat > 50.97 && p.lng < 3.9 && alike(names(p), r.names) === 2); if (l.length === 1 && r.address) { const a = around(l[0]).filter((x) => x.d < 60).map((x) => x.address); if (a.includes(r.address) || (l[0].address && numbers(l[0].address)?.join() === numbers(r.address)?.join())) add(l[0], r, 1, 0); } continue; }
  const [i, j] = K(r.lng, r.lat).split("_").map(Number), hit = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of grid.get(`${i + a}_${j + b}`) || []) { const d = metres(p, r), s = alike(names(p), r.names); if (s && d <= (s === 2 ? 100 : 60)) hit.push({ p, d, s }); else if (r.kind && p.cats[0] === r.kind && d <= KIND[r.kind] && (r.kind === "restroom" || r.kind === "pool")) hit.push({ p, d, s: 0 }); }
  hit.sort((a, b) => b.s - a.s || a.d - b.d); const top = hit.filter((h) => h.s === hit[0].s); if (top.length && (top.length === 1 || top[0].d * 2 < top[1].d)) add(top[0].p, r, top[0].s, top[0].d);
}
const EMPTY = { address: (p) => !p.address, website: (p) => !p.website, hours: (p) => !p.hours, phone: (p) => !p.tags.phone, wheelchair: (p) => !p.tags.wheelchair, name_en: (p) => !p.tags.name_en, name_fr: (p) => !p.tags.name_fr };
const count = {}, per = {}; const give = (p, f, v, src) => { const o = (out[p.id] ??= { from: {} }); o[f] = v; o.from[f] = src; count[f] = (count[f] || 0) + 1; const k = src.replace(/Q\d+/, "").trim(); (per[k] ??= {})[f] = (per[k][f] || 0) + 1; };
for (const [id, l] of plan) {
  const p = by.get(id); l.sort((a, b) => b.rank - a.rank || a.d - b.d);
  for (const f of Object.keys(EMPTY)) { if (!EMPTY[f](p)) continue; const c = l.filter((x) => x.r[f]); if (!c.length) continue; const v = c[0].r[f];
    if (f === "address" && new Set(c.map((x) => numbers(x.r.address)?.[1])).size > 1) continue; // two sources disagree
    if (f.startsWith("name_") && (flat(v) === flat(p.name) || v.length > 90)) continue; give(p, f, v, c[0].r.src); }
}
for (const p of bare) { if (out[p.id]?.address) continue; const a = door(p); if (a) give(p, "address", a.address, a.src + " (address point " + Math.round(a.d) + " m)"); }
for (const k of Object.keys(out)) { const f = out[k].from; delete out[k].from; out[k].from = f; }
fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); const sum = {}; for (const k in per) { const n = k.replace(/ \(address point.*/, ""); for (const f in per[k]) (sum[n] ??= {})[f] = (sum[n][f] || 0) + per[k][f]; }
console.log("places", Object.keys(out).length, JSON.stringify(count), "answers missing from the cache:", missing); for (const k in sum) console.log(" ", k, JSON.stringify(sum[k]));
