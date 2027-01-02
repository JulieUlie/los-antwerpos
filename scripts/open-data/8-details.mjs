// Step 8: looks for details that are still missing in src/seed.json (address, website, phone, hours, wheelchair, name in English and French)
// in two open maps that are already on disk: OpenStreetMap (ODbL: osm.duckdb, be.osm.pbf, data/open/osm.jsonl) and Overture Maps places
// (places.parquet; CDLA-Permissive-2.0, Apache-2.0 and CC0-1.0). Reads only; the seed is never changed here. The result is one JSON file:
//   {"<id>": {"address"?, "website"?, "hours"?, "phone"?, "wheelchair"?, "name_en"?, "name_fr"?, "from": {"<field>": "<source>"}}}
//
//   node scripts/open-data/8-details.mjs            about 20 seconds; the first run also makes the working files (about 15 s more)
//   FRESH=1 ...   makes the working files again, needed after the list of places or the open data changed
//   CHECK=1 ...   writes nothing, but tests the method on places whose details are known from OpenStreetMap
//
// Rules: only empty fields; the same place = the same name (or the same object) close by, and the same kind of thing; a branch of a chain must be
// the right branch; a different house number means a different place. No Google, no hours from anything but OpenStreetMap.
// Left out on purpose: hours and phones of houses of worship (fill-city.mjs leaves those out as well, one rule for every faith),
// and mobile numbers that only a company register knows, because those can be private.
import fs from "node:fs"; import readline from "node:readline"; import { createRequire } from "node:module";
const APP = process.env.APP || ".", S = process.env.WORK || "data/work";
const D = `${S}/duck/`, T = `${S}/det/`, OUT = process.env.OUT || `${S}/details-a.json`, CHECK = !!process.env.CHECK;
const { inZone, outside, LAND } = await import(`file:///${APP}/site/js/zone.js`);
const { norm, metres, cleanPlace } = await import(`file:///${APP}/src/rules.js`);
const seed = JSON.parse(fs.readFileSync(`${APP}/src/seed.json`, "utf8")).map((p, i) => ({ ...p, id: i + 1, tags: p.tags || {} })), places = seed.filter((p) => p.status !== "removed" && inZone(p));

// ---------- working files: everything within about 100 m of a place ----------
const FILES = ["ways", "nodes", "areas", "ov"].map((f) => `${T}${f}.jsonl`);
if (process.env.FRESH || FILES.some((f) => !fs.existsSync(f))) {
  const { DuckDBInstance } = createRequire(D)("@duckdb/node-api"), c = await (await DuckDBInstance.create(":memory:")).connect(), q = (s) => c.run(s);
  fs.mkdirSync(T, { recursive: true }); fs.writeFileSync(`${T}pl.csv`, "lat,lng\n" + places.map((p) => `${p.lat},${p.lng}`).join("\n"));
  await q("LOAD spatial"); await q("SET memory_limit='7GB'"); await q(`SET temp_directory='${T}tmp'`); await q("SET preserve_insertion_order=false"); await q(`ATTACH '${D}osm.duckdb' AS o (READ_ONLY)`);
  await q(`CREATE TABLE cell AS SELECT DISTINCT floor(lat*1000)::int+a la, floor(lng*1000)::int+b lo FROM read_csv('${T}pl.csv'), (SELECT unnest([-1,0,1]) a), (SELECT unnest([-2,-1,0,1,2]) b)`);
  await q("CREATE TABLE near AS SELECT id FROM o.n SEMI JOIN cell ON floor(lat*1000)::int=la AND floor(lon*1000)::int=lo");
  await q("CREATE TABLE ww AS SELECT id, tags, refs FROM o.w WHERE tags['building'] IS NOT NULL OR tags['addr:housenumber'] IS NOT NULL OR (tags['highway'] IS NOT NULL AND tags['name'] IS NOT NULL) OR tags['place']='square'");
  await q("CREATE TABLE ids AS SELECT DISTINCT id FROM (SELECT id, unnest(refs) ref FROM ww) SEMI JOIN near ON ref=near.id");
  await q("CREATE TABLE g AS SELECT u.id, list([round(n.lon,6),round(n.lat,6)] ORDER BY i) pts FROM (SELECT id, unnest(refs) ref, generate_subscripts(refs,1) i FROM ww SEMI JOIN ids USING (id)) u JOIN o.n n ON n.id=u.ref GROUP BY u.id");
  await q(`COPY (SELECT g.id, tags['addr:street'] s, tags['addr:housenumber'] h, tags['addr:postcode'] pc, tags['addr:city'] ci, tags['building'] b, tags['highway'] hw, tags['place'] pl, tags['name'] n, tags['bridge'] br, tags['tunnel'] tu, pts FROM g JOIN ww USING (id)) TO '${T}ways.jsonl' (FORMAT json)`);
  await q(`COPY (SELECT id, lat, lon lng, tags['addr:street'] s, tags['addr:housenumber'] h, tags['addr:postcode'] pc, tags['addr:city'] ci FROM o.n SEMI JOIN near USING (id) WHERE tags['addr:housenumber'] IS NOT NULL AND tags['addr:street'] IS NOT NULL) TO '${T}nodes.jsonl' (FORMAT json)`);
  // areas of postcodes, municipalities and their parts; some of their corners lie outside osm.duckdb, so those come from the extract itself
  await q("CREATE TABLE pr AS SELECT id, tags['postal_code'] pc, tags['name'] n, tags['boundary'] b, tags['admin_level'] a, refs, ref_types, ref_roles FROM o.r WHERE (tags['boundary']='postal_code' AND regexp_matches(tags['postal_code'],'^[1-9][0-9]{3}$')) OR (tags['boundary']='administrative' AND tags['admin_level'] IN ('8','9'))");
  await q("CREATE TABLE pw AS SELECT id, ref FROM (SELECT id, unnest(refs) ref, unnest(ref_types)::varchar t, unnest(ref_roles) ro FROM pr) WHERE t='way' AND ro<>'inner'");
  await q("CREATE TABLE pwr AS SELECT id wid, unnest(refs) ref, generate_subscripts(refs,1) i FROM o.w WHERE id IN (SELECT ref FROM pw)");
  await q(`CREATE TABLE pn AS SELECT id, lat, lon FROM ST_ReadOSM('${D}be.osm.pbf') WHERE kind='node' AND id IN (SELECT ref FROM pwr)`);
  await q("CREATE TABLE pg AS SELECT wid, list([round(lon,6),round(lat,6)] ORDER BY i) pts FROM pwr JOIN pn ON pn.id=pwr.ref GROUP BY wid");
  await q(`COPY (SELECT pr.id, pc, n, b, a, list(pts) lines FROM pr JOIN pw USING (id) JOIN pg ON pg.wid=pw.ref GROUP BY ALL) TO '${T}areas.jsonl' (FORMAT json)`);
  await q(`COPY (SELECT id, names.primary n, names.common::varchar nc, operating_status st, round(confidence,3) cf, basic_category b, taxonomy.primary k, brand.names.primary br, addresses[1].freeform a, addresses[1].postcode pc, addresses[1].locality lo, websites w, phones ph, list_distinct(list_transform(list_filter(sources, lambda x: x.property=''), lambda x: x.dataset)) ds, st_x(geometry) lng, st_y(geometry) lat FROM '${D}places.parquet' WHERE names.primary IS NOT NULL AND addresses[1].country='BE') TO '${T}ov.jsonl' (FORMAT json)`);
  console.log("working files made");
}
const read = async (f, each) => { for await (const l of readline.createInterface({ input: fs.createReadStream(f) })) if (l) each(JSON.parse(l)); };

// ---------- small tools ----------
const KX = 111320, K = Math.cos((51 * Math.PI) / 180);
const xy = (p, [x, y]) => [(x - p.lng) * KX * K, (y - p.lat) * KX];
const closed = (l) => l.length > 3 && l[0][0] === l.at(-1)[0] && l[0][1] === l.at(-1)[1];
/** Distance in metres from a point to a line or the edge of an area. */
const toLine = (p, l) => { let m = 1e9, a = xy(p, l[0]); for (let i = 1; i < l.length; i++) { const b = xy(p, l[i]), dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(a[0] + t * dx, a[1] + t * dy)); a = b; } return m; };
const crosses = (p, l) => { let hit = false; for (let i = 1; i < l.length; i++) { const [xi, yi] = l[i], [xj, yj] = l[i - 1]; if ((yi > p.lat) !== (yj > p.lat) && p.lng < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) hit = !hit; } return hit; };
const box = (l) => l.reduce((m, [x, y]) => [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x), Math.max(m[3], y)], [99, 99, -99, -99]);
const inBox = (p, b, e = 0) => p.lng >= b[0] - e && p.lng <= b[2] + e && p.lat >= b[1] - e && p.lat <= b[3] + e;
const G = 0.002, grid = () => { const m = new Map(); return { box(e, b) { for (let x = Math.floor(b[0] / G); x <= Math.floor(b[2] / G); x++) for (let y = Math.floor(b[1] / G); y <= Math.floor(b[3] / G); y++) { const k = x * 1e5 + y; m.has(k) ? m.get(k).push(e) : m.set(k, [e]); } }, near(p, r = 1) { const x = Math.floor(p.lng / G), y = Math.floor(p.lat / G), out = new Set(); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const e of m.get((x + i) * 1e5 + y + j) || []) out.add(e); return [...out]; } }; };
const lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r.at(-1); };

// ---------- the two maps ----------
const posts = [], parts = [], towns8 = [], builds = grid(), points = grid(), roads = grid(), objs = new Map(), osm = grid(), cityAt = {};
await read(FILES[2], (a) => { a.box = a.lines.reduce((m, l) => { const b = box(l); return [Math.min(m[0], b[0]), Math.min(m[1], b[1]), Math.max(m[2], b[2]), Math.max(m[3], b[3])]; }, [99, 99, -99, -99]); (a.b === "postal_code" ? posts : a.a === "8" ? towns8 : parts).push(a); });
const inside = (p, a) => inBox(p, a.box) && a.lines.reduce((h, l) => h !== crosses(p, l), false);
const HN = /^\d{1,4}\s?[a-zA-Z]{0,2}(\s?[-–/;,+]\s?\d{0,4}\s?[a-zA-Z]{0,2}){0,3}$/;
const nr = (h) => String(h || "").trim().replace(/\s*[;,+]\s*/g, "-").replace(/\s*[-–]\s*/g, "-").replace(/(\d)\s+([a-zA-Z])/g, "$1$2");
const ok = (x) => x.s && x.h && HN.test(x.h.trim()) && /\p{L}{3}/u.test(x.s);
const city = (x) => { if (/^\d{4}$/.test(x.pc || "") && x.ci) { const c = (cityAt[x.pc] ??= {}), n = x.ci.replace(/\s*[(,].*$/, "").trim(); c[n] = (c[n] || 0) + 1; } };
await read(FILES[0], (w) => { city(w); const b = box(w.pts); w.a = ok(w) ? { s: w.s.trim(), h: nr(w.h), pc: w.pc, ci: w.ci } : null; if (w.hw || w.pl === "square") { if (w.n && !w.b) roads.box(w, b); } else if (closed(w.pts) && (w.a || w.b)) builds.box(w, b); });
await read(FILES[1], (n) => { city(n); if (ok(n)) points.box({ ...n, a: { s: n.s.trim(), h: nr(n.h), pc: n.pc, ci: n.ci } }, [n.lng, n.lat, n.lng, n.lat]); });
const KINDS = ["shop", "amenity", "tourism", "leisure", "historic", "office", "craft", "healthcare", "man_made", "landuse", "railway"];
await read(`${APP}/data/open/osm.jsonl`, (e) => { const t = e.tags; if (t.highway || t.public_transport || /^(station_entrance|subway_entrance|tram_stop)$/.test(t.railway || "")) return; if (!KINDS.some((k) => t[k]) && !t.building) return; objs.set(`${e.type}/${e.id}`, e); if (t.name) osm.box(e, [e.lng, e.lat, e.lng, e.lat]); });
const over = grid(), overId = new Map(), overAll = []; await read(FILES[3], (x) => { overId.set(x.id, x); if (outside(x) > 1) return; overAll.push(x); over.box(x, [x.lng, x.lat, x.lng, x.lat]); });

// ---------- the town behind a postcode ----------
const FIXED = { 2000: "Antwerpen", 2018: "Antwerpen", 2020: "Antwerpen", 2030: "Antwerpen", 2040: "Antwerpen", 2050: "Antwerpen", 2060: "Antwerpen", 2100: "Deurne", 2140: "Borgerhout", 2150: "Borsbeek", 2170: "Merksem", 2180: "Ekeren", 2600: "Berchem", 2610: "Wilrijk", 2660: "Hoboken", 9000: "Gent", 9030: "Mariakerke", 9031: "Drongen", 9032: "Wondelgem", 9040: "Sint-Amandsberg", 9041: "Oostakker", 9042: "Gent", 9051: "Sint-Denijs-Westrem", 9052: "Zwijnaarde", 2800: "Mechelen", 9090: "Melle", 9820: "Merelbeke",
  1000: "Bruxelles", 1020: "Bruxelles", 1120: "Bruxelles", 1130: "Bruxelles", 1030: "Schaerbeek", 1040: "Etterbeek", 1050: "Ixelles", 1060: "Saint-Gilles", 1070: "Anderlecht", 1080: "Molenbeek-Saint-Jean", 1081: "Koekelberg", 1082: "Berchem-Sainte-Agathe", 1083: "Ganshoren", 1090: "Jette", 1140: "Evere", 1150: "Woluwe-Saint-Pierre", 1160: "Auderghem", 1170: "Watermael-Boitsfort", 1180: "Uccle", 1190: "Forest", 1200: "Woluwe-Saint-Lambert", 1210: "Saint-Josse-ten-Noode" };
const partOf = (p, l) => (l.find((a) => inside(p, a))?.n || "").split(" - ")[0];
function town(p) {
  const at = posts.filter((a) => inside(p, a)); if (new Set(at.map((a) => a.pc)).size !== 1) return ""; const pc = at[0].pc;
  if (FIXED[pc] && !(pc === "9090" && /Merelbeke/.test(partOf(p, parts)))) return `${pc} ${FIXED[pc]}`;
  const seen = Object.entries(cityAt[pc] || {}).sort((a, b) => b[1] - a[1]), sum = seen.reduce((s, x) => s + x[1], 0), part = partOf(p, parts);
  if (seen[0] && seen[0][1] >= 5 && seen[0][1] / sum > 0.8) return `${pc} ${seen[0][0]}`;
  if (part && seen.some(([n]) => norm(n) === norm(part))) return `${pc} ${part}`;
  const gem = partOf(p, towns8); return gem ? `${pc} ${gem}` : "";
}
const full = (p, a) => { const t = town(p); return t && (!a.pc || !/^\d{4}$/.test(a.pc) || t.startsWith(a.pc)) ? `${a.s} ${a.h}, ${t}` : ""; };

// ---------- comparing streets, numbers and names ----------
const street = (s) => { let x = norm(String(s).replace(/\bst[.r]*\s*$/i, "straat").replace(/(\p{L})str\.?(?=\s|$)/giu, "$1straat").replace(/(\p{L})(stwg|steenw|stw)\.?(?=\s|$)/giu, "$1steenweg").replace(/\bstwg\.?/gi, "steenweg").replace(/^ch(au)?(ss[ée]e)?\.?\s/i, "chaussee ").replace(/^av(e)?\.?\s/i, "avenue ").replace(/^b(oulevar|lv|l|v)?d\.?\s/i, "boulevard ").replace(/^r\.\s/i, "rue ").replace(/^pl\.\s/i, "place ").replace(/\bst[.-]\s*/gi, "sint ").replace(/\bdr\.?\s/gi, "dokter ").replace(/['’]/g, " ")); return x.replace(/ /g, ""); };
const halves = (s) => String(s).split(/\s+[-/]\s+|\s*\/\s*/).filter(Boolean).map(street);
const sameStreet = (a, b) => halves(a).some((x) => halves(b).some((y) => x === y || (Math.min(x.length, y.length) > 7 && lev(x, y) <= (x.length > 14 ? 2 : 1))));
const nums = (h) => { const m = String(h).toLowerCase().match(/\d+/g)?.map(Number) || []; const r = /^\d+\s*[a-z]?\s*-\s*\d+/.test(h) && m[1] > m[0] && m[1] - m[0] < 60; return r ? { lo: m[0], hi: m[1] } : { lo: m[0], hi: m[0], more: m }; };
const sameNr = (a, b) => { const x = nums(a), y = nums(b); return x.lo <= y.hi && y.lo <= x.hi; };
/** "Street 12, 2000 Town", "STREET 12 bus 3" or "12 Street" in two parts. */
const split = (a) => { const s = String(a || "").split(",")[0].trim().replace(/\s+(bus|bte|boite|boîte|box|b)\s*\S+$/i, ""); let m = s.match(/^(.*?\p{L}.*?)[\s,]+(\d{1,4}\s?[a-zA-Z]?(?:\s?[-–/]\s?\d{1,4}\s?[a-zA-Z]?)?)$/u); if (m) return { s: m[1].trim(), h: nr(m[2]) }; m = s.match(/^(\d{1,4}[a-zA-Z]?)\s+(\p{L}.*)$/u); return m ? { s: m[2].trim(), h: nr(m[1]) } : null; };
const agree = (a, b) => (!a || !b ? 0 : sameStreet(a.s, b.s) ? (sameNr(a.h, b.h) ? 1 : -1) : -1);
const TOWNS = new Set(`antwerpen antwerp anvers gent ghent gand mechelen malines brussel brussels bruxelles belgie belgium belgique ${Object.values(FIXED).concat(towns8.map((a) => a.n || ""), parts.map((a) => a.n || "")).map(norm).join(" ")}`.split(" ").filter((w) => w.length > 3));
const LIGHT = new Set("the de het t s van in en and et a of le la les du des der den bv bvba nv sa srl sprl restaurant resto brasserie bistro cafe bar taverne pizzeria frituur friture snack bakkerij boulangerie patisserie slagerij boucherie apotheek pharmacie kapsalon coiffure hotel winkel shop store optiek opticien bloemen traiteur".split(" "));
const words = (s) => norm(s).split(" ").filter(Boolean), tight = (s) => words(s).filter((w) => !LIGHT.has(w) && !TOWNS.has(w)).join("");
/** 3 = the same name, 2 = the same apart from a town, a legal form or "café"; 0 = something else. */
function alike(a, b) {
  const x = norm(a), y = norm(b); if (!x || !y) return 0; if (x === y || x.replace(/ /g, "") === y.replace(/ /g, "")) return 3;
  const p = tight(a), q = tight(b); if (p.length > 2 && p === q) return 2;
  if (p.length > 7 && q.length > 7 && lev(p, q) <= 1 && p.replace(/\D/g, "") === q.replace(/\D/g, "")) return 2;
  return 0;
}
const osmNames = (t) => [...["name", "name:nl", "name:fr", "name:en", "alt_name", "official_name", "short_name"].flatMap((k) => (t[k] || "").split(";")), ...(t.name || "").split(" - ").filter((x) => x.length > 5)].filter(Boolean);
const mine = (p) => [p.name, p.tags.name_en, p.tags.name_fr].filter(Boolean);
const best = (p, l) => Math.max(0, ...mine(p).flatMap((a) => l.map((b) => alike(a, b))));

// ---------- kinds ----------
const OPEN = new Set("park statue fountain memorial streetart dogs play bikeshare charging parking bookbox viewpoint market quarter skatepark garden nature ferry train fishing marina".split(" ")); // what stands outside gets a street without a number; churches and castles do not: for those the nearest street was wrong in one of three
const BARE = new Set("statue fountain memorial streetart dogs play bikeshare bookbox viewpoint quarter charging atm restroom parking ferry train park garden nature skatepark".split(" ")); // never looked up by name in Overture
const has = (p, s) => p.cats.some((c) => s.has(c)), set = (s) => new Set(s.split(" "));
const FAM = { food: set("restaurant lunch fastfood frituur kebab bakery coffeeshop coffeestore bar club brewery drinks deli icecream chocolate butcher produce italian chinese asian pizza mediterranean japanese vietnamese veggie burger mezze indian belgian grill latin thai french seafood tapas african hotel nightshop supermarket concert"), shop: set("shop clothing shoes designer thrift electronics nerd hardware diamond bookstore kruidvat supermarket nightshop mall bakery coffeestore market deli chocolate interior flowers bikes gallery drinks butcher produce antiques toys optician sportshop pets music gifts tattoo fabric press phones beauty hair"), care: set("pharmacy hospital vet beauty hair optician tattoo kruidvat laundry"), money: set("bank post"), fun: set("museum gallery theatre concert cinema club library monument castle townhall escape zoo fort info university mall"), sport: set("sport gym tennis football climbing pool play escape marina fishing sportshop"), civic: set("police fire townhall university library post info hospital museum"), faith: set("worship church mosque synagogue temple pagoda orthodox cathedral"), fuel: set("fuel laundry"), bike: set("bikes") };
const OFAM = [[/place_of_worship|religious/, ["faith"]], [/restaurant|eatery|^bar$|cafe|coffee|food|beverage|lounge|brewery|winery|nightlife|dance_club|smoothie|farm|butcher/, ["food"]], [/hotel|lodging|bed_and|inn|resort/, ["food"]], [/store|shopping|superstore|supplier|wholesaler|manufacturer|kiosk|printing|animal|market|arts_crafts/, ["shop", "food", "care"]], [/beauty|wellness|personal/, ["care"]], [/pharmacy|hospital|emergency|vision|medical|veterin|surgery|clinic/, ["care"]], [/bank|credit_union|shipping|financial/, ["money"]], [/gym|fitness|sport|swimming|recreation|stadium|court|skating|marina|arcade/, ["sport"]], [/museum|gallery|theat|music_venue|cultural|arts_and|historic|castle|monument|amusement|zoo|aquarium|gaming|event_venue|performing|attraction|attractie|community_center|planetarium|comedy|library|fort$|casino/, ["fun"]], [/police|fire_station|government|library|college|campus|civic|community_and|public_safety|courthouse|post_office|place_of_learning/, ["civic"]], [/gas_station|fueling|laundry/, ["fuel", "care"]], [/vehicle|automotive|auto_dealer|rental|bicycle/, ["shop", "fuel"]]];
const fam = (x) => { const k = `${x.b || ""}`; if (/^(atm|parking|ev_charging|bus_|train_|public_transit|condominium|apartment|real_estate|bridge|geographic)/.test(k)) return []; return [...new Set(OFAM.filter(([re]) => re.test(k)).flatMap(([, f]) => f))]; };
const kindOk = (p, x) => fam(x).some((f) => has(p, FAM[f])) && (has(p, FAM.faith) === /worship|religious/.test(x.b || ""));
const SOLO = /^(parking|charging_station|bicycle_rental|atm|toilets|bicycle_parking|fuel|parcel_locker|vending_machine|post_box|playground|artwork|memorial|information|place_of_worship|school|kindergarten|college|university|pitch|recycling|taxi|car_rental|car_sharing|motorcycle_parking|monument|park|garden|cemetery|hotel|hospital|clinic|doctors|bank|post_office|pharmacy|museum|library|police|fire_station|townhall|theatre|cinema|sports_centre|fitness_centre|mall|swimming_pool|station|grave_yard|nature_reserve|dog_park|marina|drinking_water|shelter|apartments|residential)$/;
const kinds = (t) => KINDS.map((k) => t[k]).filter((v) => v && v !== "yes"), solo = (t) => kinds(t).filter((v) => SOLO.test(v)).sort();

// ---------- values ----------
const phone = (v, mobile = true) => { for (const one of String(v || "").split(/[;,/](?=\s*(?:\+|0))|\sor\s/)) { let d = one.replace(/\(0\)/g, "").replace(/[^\d+]/g, ""); d = d.replace(/^00/, "+"); if (/^32\d{8,9}$/.test(d)) d = "+" + d; if (/^0[1-9]\d{7,8}$/.test(d)) d = "+32" + d.slice(1); d = d.replace(/^\+320/, "+32"); const cell = /^\+324[5-9]\d{7}$/.test(d); if ((cell && mobile) || (/^\+32([1-9]\d{7})$/.test(d) && !/^\+3290/.test(d) && !/^\+32(\d)\1{7}$/.test(d))) return d; } return ""; };
const NOSITE = /(^|\.)(facebook|fb|instagram|twitter|x|tiktok|youtube|youtu|linkedin|pinterest|google|goo|g|bit|linktr|wikipedia|wikimedia|wikidata|openstreetmap|foursquare|tripadvisor|booking|hotels|expedia|airbnb|ubereats|deliveroo|takeaway|just-eat|thefork|lafourchette|resto|yelp|goudengids|pagesdor|infobel|hoursmap|openingsuren|treatwell|salonkee|cylex|trustpilot|linkedin|whatsapp|wa|onroerenderfgoed|inventaris|erfgoed|irismonument|heritage|kbopub|companyweb|trendstop|whitepages|waze|apple|here|t|sites\.google|business|lnk|vlaanderen-vakantieland|standbeelden|vanderkrogt|beacons|eatbu|square|blogspot|issuu)\.(com|be|nl|org|net|gov|eu|ee|ly|gl|page|site|me|brussels|co|bio|link|fr|vlaanderen)$/i;
function site(w) { w = String(w || "").split(/[;\s]/)[0]; if (!w) return ""; if (!/^https?:/i.test(w)) { if (!/^[\w-]+(\.[\w-]+)+/.test(w)) return ""; w = "https://" + w; } let u; try { u = new URL(w); } catch { return ""; } if (!/\.[a-z]{2,}$/i.test(u.hostname) || NOSITE.test(u.hostname) || /onroerenderfgoed|irismonument|google\./i.test(u.hostname) || w.length > 160) return ""; for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|y_source|hsa_|cid$|ref$|source$|mc_)/i.test(k)) u.searchParams.delete(k); u.protocol = u.protocol.toLowerCase(); w = u.href; return cleanPlace({ website: w }).errors.length ? "" : w; }
const key = (w) => w.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
const DAY = "(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|off|closed|open|sunrise|sunset|easter|week|24/7)";
const hours = (h) => { h = String(h || "").trim(); if (!h || h.length > 300 || !/\d|off|sun/.test(h)) return ""; const rest = h.replace(/"[^"]*"/g, "").replace(new RegExp(DAY, "g"), "").replace(/unknown/g, ""); return /^[\d\s:;,.+\-|()[\]/]*$/.test(rest) && /\d\d:\d\d|24\/7|sun(rise|set)/.test(h) && !/\b([3-9]\d):|:[6-9]\d/.test(h) ? h : ""; };
// a page of another branch: it names a town that is not this one
const wrongTown = (p, w) => { let path; try { const u = new URL(w); path = decodeURIComponent(u.pathname).toLowerCase(); } catch { return false; } const t = norm(path.replace(/[-_/.]/g, " ")).split(" ").filter((x) => x.length > 3 && TOWNS.has(x)); if (!t.length) return false; const near = norm(`${town(p)} ${partOf(p, parts)} ${partOf(p, towns8)} ${p.address || ""} ${p.name}`), zone = LAND.map(([n, x, y]) => [n, metres(p, { lng: x, lat: y })]).sort((a, b) => a[1] - b[1])[0][0], own = { Antwerp: "antwerpen antwerp anvers", Mechelen: "mechelen malines", Brussels: "brussel brussels bruxelles", Ghent: "gent ghent gand" }[zone]; return !t.some((x) => near.includes(x) || own.includes(x)); };

// ---------- chains and shared pages ----------
const where = new Map(); for (const x of [...overAll.map((o) => ({ n: o.n, lat: o.lat, lng: o.lng })), ...places.map((p) => ({ n: p.name, lat: p.lat, lng: p.lng }))]) { const k = tight(x.n) || norm(x.n); if (!where.has(k)) where.set(k, []); where.get(k).push(x); }
const chain = new Map(); const isChain = (n) => { const k = tight(n) || norm(n); if (!chain.has(k)) { const l = where.get(k) || []; chain.set(k, l.some((x) => metres(x, l[0]) > 300)); } return chain.get(k); };
const pageOf = new Map(), lineOf = new Map(); for (const x of overAll) { for (const w of x.w || []) { const k = key(w); if (!pageOf.has(k)) pageOf.set(k, new Set()); pageOf.get(k).add(tight(x.n) || norm(x.n)); } for (const t of x.ph || []) { const k = phone(t); if (k) { if (!lineOf.has(k)) lineOf.set(k, []); lineOf.get(k).push(x); } } }
for (const p of places) if (p.website) { const k = key(p.website); if (!pageOf.has(k)) pageOf.set(k, new Set()); pageOf.get(k).add(tight(p.name) || norm(p.name)); }
const kin = (a, b) => a === b || (Math.min(a.length, b.length) > 3 && (a.includes(b) || b.includes(a)));
const sharedPage = (p, w) => [...(pageOf.get(key(w)) || [])].filter((n) => !kin(n, tight(p.name) || norm(p.name))).length > 0;
const sharedLine = (p, t) => (lineOf.get(t) || []).some((x) => !kin(tight(x.n) || norm(x.n), tight(p.name) || norm(p.name)) || metres(p, x) > 400);

// ---------- addresses from buildings ----------
const areaOf = (e) => (e?.line && e.type !== "node" && Array.isArray(e.line[0]) && typeof e.line[0][0] === "number" && closed(e.line) ? e.line : null);
const diff = (l) => { const out = []; for (const a of l) if (!out.some((b) => a.h.toLowerCase() === b.h.toLowerCase() && sameStreet(a.s, b.s))) out.push(a); return out; };
// Tested on places whose address is known: the building around a place is right in about 92% when that building also stands on the nearest street
// (most others are one door off in OpenStreetMap itself). "Nearest address" alone was right in only 47 to 72%, so that is not used.
function fromBuilding(p, e, skip) {
  const at = e ? { lat: e.lat, lng: e.lng } : p, area = areaOf(e), pts = points.near(at).filter((n) => `node/${n.id}` !== skip), bs = builds.near(at).filter((w) => `way/${w.id}` !== skip), road = roadsAt(at)[0], good = (a) => road && sameStreet(road.n, a.s) && a.h.split("-").length < 3;
  if (e && e.type !== "node") { // the place is a building of its own: only what lies in it counts
    if (!area || !e.tags.building) return null; const b = box(area), l = diff([...pts.filter((n) => inBox(n, b) && crosses(n, area)).map((n) => n.a), ...bs.filter((w) => w.a && (() => { const c = box(w.pts), m = { lng: (c[0] + c[2]) / 2, lat: (c[1] + c[3]) / 2 }; return inBox(m, b) && crosses(m, area); })()).map((w) => w.a)]);
    return l.length === 1 && good(l[0]) ? [l[0], "address inside the building"] : null;
  }
  const inb = bs.filter((w) => crosses(at, w.pts)); if (!inb.some((w) => w.a)) return null;
  const l = pts.filter((n) => inb.some((x) => inBox(n, box(x.pts), 1e-5) && (crosses(n, x.pts) || toLine(n, x.pts) < 1))), all = diff([...inb.filter((x) => x.a).map((x) => x.a), ...l.map((n) => n.a)]);
  if (all.length !== 1 || !good(all[0]) || bs.some((w) => w.a && !inb.includes(w) && agree(w.a, all[0]) < 1 && toLine(at, w.pts) < 1)) return null;
  return [all[0], "the building it is in"];
}
const NOROAD = /^(motorway|trunk|motorway_link|trunk_link|proposed|construction|bus_stop|platform|corridor|elevator|raceway|services|rest_area|cycleway)$/;
const roadsAt = (at) => roads.near(at).filter((r) => !NOROAD.test(r.hw || "") && !(r.br && r.br !== "no") && !(r.tu && r.tu !== "no") && /\p{L}{3}/u.test(r.n) && !/^(F\d|LF|GR)|tunnel|viaduct|brug$|route|^(buurtweg|voetweg|chemin|sentier|weg)\s*(nr\.?\s*)?\d|fiets(ost|snel)|wandel/i.test(r.n)).map((r) => ({ n: r.n.trim(), d: closed(r.pts) && crosses(at, r.pts) ? 0 : toLine(at, r.pts) })).sort((a, b) => a.d - b.d);
const streetOf = (at) => { const [r] = roadsAt(at); return r && r.d <= 40 ? r.n : ""; };

// ---------- the search ----------
const out = {}, n = {}, why = {}, put = (p, f, v, from) => { const had = { name_en: p.tags.name_en, name_fr: p.tags.name_fr, phone: p.tags.phone, wheelchair: p.tags.wheelchair }[f] ?? p[f]; if (!v || had || out[p.id]?.[f]) return; const o = (out[p.id] ??= { from: {} }); o[f] = v; o.from[f] = from; n[f] = (n[f] || 0) + 1; why[`${f}: ${from}`] = (why[`${f}: ${from}`] || 0) + 1; };
const test = { near: [0, 0], street: [0, 0], over: [0, 0], phone: [0, 0], bad: [] };
for (const p of places) {
  const faith = has(p, FAM.faith), id = /^(node|way|relation)\//.test(p.osm || "") ? p.osm : "", raw = objs.get(id), dRaw = raw ? metres(p, raw) : 0, area0 = areaOf(raw);
  // her own list may point to the mall or the theatre a place is in: then the object is only the building around it
  const own = raw && (p.added || best(p, [...osmNames(raw.tags), raw.tags.brand || ""]) >= 2) && (dRaw < 150 || (area0 && crosses(p, area0))) ? raw : null, t = own?.tags || {};
  const pos = own && dRaw < 60 ? own : null;
  // the same place drawn twice: as a point and as a building
  const twins = (p.cats.some((c) => /^(bikeshare|charging|atm|restroom|bookbox|dogs)$/.test(c)) ? [] : osm.near(pos || p)).filter((e) => e !== own && metres(pos || p, e) <= (isChain(p.name) ? 40 : 60) && best(p, osmNames(e.tags)) >= 2 && !["disused", "abandoned", "was"].some((g) => Object.keys(e.tags).some((k) => k.startsWith(g + ":"))))
    .filter((e) => { const a = solo(t), b = solo(e.tags), x = kinds(e.tags); if (own && t["addr:housenumber"] && e.tags["addr:housenumber"] && agree({ s: t["addr:street"] || "", h: t["addr:housenumber"] }, { s: e.tags["addr:street"] || "", h: e.tags["addr:housenumber"] }) < 0) return false; if (!x.length) return !faith || /church|chapel|cathedral|mosque|synagogue|temple|religious/.test(e.tags.building || ""); return own ? (a.length || b.length ? a.some((k) => b.includes(k)) : kinds(t).some((k) => x.includes(k)) || KINDS.slice(0, 2).some((k) => t[k] && e.tags[k])) : p.cats[0] !== "parking" ? !b.length || (faith && b.includes("place_of_worship")) : b.includes("parking"); });
  const src = [...(own ? [own] : []), ...twins.sort((a, b) => metres(p, a) - metres(p, b))];
  const tagged = (e) => { const g = e.tags, s = g["addr:street"] || g["addr:place"]; return s && g["addr:housenumber"] && HN.test(g["addr:housenumber"].trim()) ? { s: s.trim(), h: nr(g["addr:housenumber"]), pc: g["addr:postcode"] } : null; };
  for (const e of src) {
    const g = e.tags, from = e === own ? "OpenStreetMap" : "OpenStreetMap (same place, other object)", w = site(g.website || g["contact:website"] || g.url);
    const a = tagged(e); if (a) put(p, "address", full(e, a), from);
    if (w && !(e !== own && sharedPage(p, w)) && !wrongTown(p, w)) put(p, "website", w, from);
    if (!faith) { put(p, "hours", hours(g.opening_hours), from); put(p, "phone", phone(g.phone || g["contact:phone"] || g["contact:mobile"]), from); }
    if (/^(yes|no|limited|designated)$/.test(g.wheelchair || "")) put(p, "wheelchair", g.wheelchair, from);
    if (osmNames(g).some((x) => norm(x) === norm(p.name))) for (const [f, k] of [["name_en", "name:en"], ["name_fr", "name:fr"]]) if (g[k] && g[k].length < 120 && norm(g[k]) !== norm(p.name) && !/[;\u0590-\u06ff]/.test(g[k])) put(p, f, g[k].trim(), from);
  }
  // what is known about the address, for the comparison with Overture
  const hide = CHECK && own && tagged(own), known = hide ? null : split(p.address) || src.map(tagged).find(Boolean) || null, sure = p.result === "confirmed" && (pos || (own && p.added)), inf = sure ? fromBuilding(p, own, CHECK ? id : "") : null;
  if (CHECK && own && inf && tagged(own) && !has(p, OPEN)) { const g = agree(inf[0], tagged(own)) > 0; test.near[g ? 0 : 1]++; if (!g && test.bad.length < 400) test.bad.push(`${p.id} ${p.name}: ${inf[0].s} ${inf[0].h} (${inf[1]}) / ${tagged(own).s} ${tagged(own).h}`); }
  if (CHECK && own?.tags["addr:street"] && has(p, OPEN)) { const g = streetOf(own); if (g) { const y = sameStreet(g, own.tags["addr:street"]); test.street[y ? 0 : 1]++; if (!y) test.bad.push(`STREET ${p.id} ${p.name} (${p.cats}): ${g} / ${own.tags["addr:street"]}`); } }
  // the same place in Overture
  let hit = null, other = false; const direct = /^overture\//.test(p.osm || "") ? overId.get(p.osm.slice(9)) : null, many = isChain(p.name);
  if (direct) hit = { x: direct, d: 0, g: agree(known, split(direct.a)), v: 99 };
  else if (!has(p, BARE)) for (const x of over.near(p, 2)) {
    const d = metres(pos || p, x); if (d > 250 || x.cf < 0.5 || /closed/.test(x.st || "") || !kindOk(p, x)) continue; const s = best(p, [x.n]); if (!s) continue;
    const xa = split(x.a), g = agree(known, xa), i = known ? 0 : agree(inf?.[0], xa);
    if (i < 0 && d < 60) other = true; // the two maps do not agree: then no address at all
    if (g < 0 || i < 0 || (g < 1 && i < 1 && d > (many ? 30 : 60))) continue;
    const v = (g > 0 ? 100 : i > 0 ? 80 : 0) + s * 10 + x.cf * 10 - d / 5; if (!hit || v > hit.v) hit = { x, d, g: g || i, v, xa };
  }
  if (hit) {
    const { x } = hit, from = `Overture Maps (${(x.ds || []).filter((y) => y !== "Overture").join(", ") || "places"})`, register = (x.ds || []).every((y) => /BrightQuery|Overture/.test(y));
    const ph = (x.ph || []).map((y) => phone(y, !register)).find(Boolean); if (ph && !faith && !sharedLine(p, ph)) { if (CHECK && own && phone(t.phone || t["contact:phone"])) { const r = phone(t.phone || t["contact:phone"]) === ph; test.phone[r ? 0 : 1]++; } put(p, "phone", ph, from); }
    const w = (x.w || []).map(site).find(Boolean); if (w && !sharedPage(p, w) && !wrongTown(p, w)) put(p, "website", w, from);
    // an address from Overture counts when OpenStreetMap has the same street and number close by; its spelling wins
    const xa = hit.xa || split(x.a); if (xa && !has(p, OPEN)) { const c = [...points.near(x), ...points.near(p), ...builds.near(p)].filter((b) => b.a && b.a.h.toLowerCase() === xa.h.toLowerCase() && (b.pts ? toLine(p, b.pts) : metres(p, b)) < 80).find((b) => sameStreet(b.a.s, xa.s)); if (c && !(inf && agree(inf[0], xa) < 0)) { if (CHECK && own && tagged(own)) { const g = agree(c.a, tagged(own)) > 0; test.over[g ? 0 : 1]++; } put(p, "address", full(p, c.a), `${from}, checked with OpenStreetMap`); } }
  }
  // no address yet: the building, or only the street for what stands outside
  if (!p.address && !out[p.id]?.address) {
    if (inf && !other && !has(p, OPEN)) put(p, "address", full(pos || own || p, inf[0]), `OpenStreetMap: ${inf[1]}`);
    if (!out[p.id]?.address && sure && has(p, OPEN)) { const s = streetOf(own || p), w = s && town(own || p); if (w) put(p, "address", `${s}, ${w}`, "OpenStreetMap: nearest street"); }
  }
}
// one page or phone on several different places belongs to none of them
for (const f of ["website", "phone"]) { const at = new Map(); for (const p of places) { const v = (f === "phone" ? phone(p.tags.phone) : p.website) || out[p.id]?.[f]; if (v) { const k = f === "phone" ? v : key(v); at.has(k) ? at.get(k).push(p) : at.set(k, [p]); } } for (const l of at.values()) for (const p of l) if (out[p.id]?.[f] && out[p.id].from[f] !== "OpenStreetMap" && l.some((q) => q !== p && !kin(tight(p.name) || norm(p.name), tight(q.name) || norm(q.name)))) { delete out[p.id][f]; delete out[p.id].from[f]; n[f]--; n["dropped " + f] = (n["dropped " + f] || 0) + 1; } }
for (const k of Object.keys(out)) if (Object.keys(out[k]).length < 2) delete out[k];
console.log("places", places.length, "with something new", Object.keys(out).length, n);
if (CHECK) { const pc = ([a, b]) => `${a} right, ${b} different (${((100 * a) / (a + b || 1)).toFixed(1)}%)`; console.log("address from the building:", pc(test.near), "\nnearest street:", pc(test.street), "\naddress from Overture:", pc(test.over), "\nphone from Overture:", pc(test.phone)); fs.writeFileSync(`${T}check.txt`, test.bad.join("\n")); }
else { fs.writeFileSync(OUT, "{\n" + Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n") + "\n}\n"); for (const [k, v] of Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(v, k); }
