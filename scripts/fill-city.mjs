// The big fill (Julie, 1 Jan 2027: "de map voelt nog te leeg aan, zorg voor veel gepinde locaties", "met grote varieteit, split ook per soort
// restaurant", "duid politiebureaus, ziekenhuizen en ATMs aan", "use more sources"). Reads the open data in data/open/ (OpenStreetMap extract and
// Overture Maps, see README) and does three things for the four cities:
//   1. her own places: checks each one against both sources and adds address, hours, phone, website and kitchen where they were missing;
//   2. adds places from OpenStreetMap; 3. adds places that only Overture knows, when two of its sources agree, in blocks that stay thin.
// Real names only. Every house of worship follows one rule, the same for each faith: a public place of worship with a name in OpenStreetMap.
import fs from "node:fs"; import readline from "node:readline";
import { FIELDS, cleanPlace, metres, norm, similarity } from "../src/rules.js";
import { inZone } from "../site/js/zone.js";
import { KITCHENS } from "../site/js/categories.js";
const now = Math.round(fs.statSync("data/open/osm.jsonl").mtimeMs), S = 0.005;
const grid = () => { const m = new Map(), k = (x, y) => `${x},${y}`; return { add(e) { const a = k(Math.floor(e.lng / S), Math.floor(e.lat / S)); m.has(a) ? m.get(a).push(e) : m.set(a, [e]); }, near(p) { const x = Math.floor(p.lng / S), y = Math.floor(p.lat / S), out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...(m.get(k(x + i, y + j)) || [])); return out; } }; };
const els = []; for await (const l of readline.createInterface({ input: fs.createReadStream("data/open/osm.jsonl") })) if (l) { const e = JSON.parse(l); els.push(e); }
const over = JSON.parse(fs.readFileSync("data/open/places.json", "utf8")).filter((x) => x.n && x.cf >= 0.3);
const osm = grid(), ovt = grid(), streets = grid(), parks = grid();
for (const e of els) { if (e.tags.highway) { if (e.tags.name) streets.add(e); } else { osm.add(e); if (e.tags.leisure === "park" && e.tags.name) parks.add(e); } } for (const x of over) ovt.add(x);

// ---------- kinds ----------
const pick = (v, map) => { for (const [re, cat, w] of map) if (v && re.test(v)) return [cat, w]; };
const KITCHEN = [[/mezze|turk|liban|leban|syri|persian|iran|moroc|maroc|arab|middle_east|afghan|falafel|kurd|palestin|iraq|armen|georgian|uzbek/, "mezze"], [/japan|sushi|ramen|izakaya|teppanyaki/, "japanese"], [/india|pakist|nepal|curry|tandoor|bangla|sri_lank|tibet/, "indian"], [/chin|thai|viet|asia|korea|wok|indones|malay|filip|noodle|dumpling|dim_sum|bubble|poke|taiwan|singapor/, "asian"], [/ethiop|eritre|africa|congo|senegal|ghana|nigeria|camero|tunis/, "african"], [/mexic|taco|burrito|tex-mex|latin|brazil|brasil|peru|argentin|colomb|south_americ|caribb|cuba|venezuel/, "latin"], [/greek|griek|spanish|spaans|tapas|portug|mediter|balkan|croat|paella/, "mediterranean"], [/ital|pizz|pasta|trattoria|osteria|ristorante/, "italian"], [/burger/, "burger"], [/vegan|vegetar|veggie|salad/, "veggie"], [/seafood|\bfish\b|mussel|oyster|zeevrucht|vishuis/, "seafood"], [/steak|grill|barbecue|bbq|\bribs\b/, "grill"], [/french|frans|bistro|brasserie|creper|crêper/, "french"], [/belg|flem|vlaams|regional|traditional|stoemp|stoofvlees/, "belgian"]];
const kitchen = (t, name = "") => { for (const s of [t.cuisine, name]) if (s) { const first = s.toLowerCase().replace(/[\s]+/g, s === name ? " " : "_"); for (const [re, k] of KITCHEN) if (re.test(first) && !(s === name && k === "french" && !/fran|crêp|crep/i.test(name))) return k; } };
function kind(t) {
  const a = t.amenity, s = t.shop;
  if (a === "place_of_worship") return ["worship", 6];
  if (/skateboard|skate/.test(t.sport || "") && t.leisure) return ["skatepark", 9];
  if (/kebab|doner|döner|shawarma/i.test(`${t.cuisine} ${t.name}`) && /fast_food|restaurant/.test(a || "")) return ["kebab", 2];
  return (t.tourism !== "artwork" && pick(t.tourism, [[/^museum$/, "museum", 8], [/^gallery$/, "gallery", 4], [/^(zoo|aquarium)$/, "zoo", 8], [/^theme_park$/, "play", 6], [/^(attraction|viewpoint)$/, "monument", 5], [/^(hotel|hostel)$/, "hotel", 3]]))
    || pick(a, [[/^(theatre|music_venue|arts_centre|concert_hall)$/, "concert", 5], [/^cinema$/, "cinema", 9], [/^library$/, "library", 7], [/^hospital$/, "hospital", 9], [/^police$/, "police", 9], [/^atm$/, "atm", 9], [/^marketplace$/, "market", 5], [/^pharmacy$/, "pharmacy", 3], [/^nightclub$/, "club", 5], [/^restaurant$/, "restaurant", 2.5], [/^(bar|pub|biergarten)$/, "bar", 2], [/^cafe$/, "coffeeshop", 2], [/^(fast_food|ice_cream)$/, "fastfood", 2.5], [/^parking$/, "parking", 1]])
    || (t.healthcare === "hospital" ? ["hospital", 9] : null)
    || (["station", "halt"].includes(t.railway) && !/subway|light_rail|tram|miniature/.test(`${t.station} ${t.usage}`) ? ["train", 9] : null)
    || pick(t.historic, [[/^(fort|bunker|fortification)$/, "fort", 5], [/^(castle|manor|city_gate|tower|ruins|monument|windmill|ship|building|farm|church|monastery)$/, "monument", 5], [/^memorial$/, "monument", 1.5]]) || (t.man_made === "windmill" ? ["monument", 6] : null)
    || (t.tourism === "artwork" ? ["monument", 2.5] : null) || (t.leisure === "marina" ? ["marina", 9] : null)
    || (t.landuse === "cemetery" || a === "grave_yard" ? ["cemetery", 5] : null)
    || ((/swimming/.test(t.sport || "") && /sports_centre|swimming_pool|sports_hall/.test(t.leisure || "")) || t.leisure === "water_park" ? ["pool", 6] : null)
    || pick(t.leisure, [[/^(park|garden|nature_reserve)$/, "park", 5], [/^(stadium|sports_centre|ice_rink|bowling_alley|sports_hall|track)$/, "sport", 4], [/^fitness_(centre|station)$/, "gym", 3], [/^fishing$/, "fishing", 6], [/^playground$/, "play", 5], [/^pitch$/, "sport", 2]])
    || pick(s, [[/^supermarket$/, "supermarket", 4], [/^(bakery|pastry)$/, "bakery", 2.5], [/^(chocolate|confectionery)$/, "chocolate", 4], [/^(mall|department_store)$/, "mall", 6], [/^(second_hand|charity|antiques)$/, "thrift", 4], [/^(clothes|shoes|boutique|fashion_accessories)$/, "clothing", 1.5], [/^(electronics|computer|mobile_phone|hifi|appliance)$/, "electronics", 2], [/^(jewelry|watches)$/, "diamond", 1.5], [/^books$/, "bookstore", 4], [/^(doityourself|hardware|paint)$/, "hardware", 3], [/^(games|toys|comic|comics|video_games|anime|collector)$/, "nerd", 4], [/^(coffee|tea)$/, "coffeestore", 4], [/^(chemist|perfumery|cosmetics)$/, "kruidvat", 2], [/^(butcher|seafood|cheese|deli|wine|alcohol|greengrocer|farm|beverages)$/, "deli", 2.5], [/^(florist|garden_centre)$/, "flowers", 2.5], [/^bicycle$/, "bikes", 3], [/^(furniture|interior_decoration|houseware|kitchen|bed|lighting)$/, "interior", 2], [/^art$/, "gallery", 3], [/^(convenience|kiosk|newsagent)$/, "nightshop", 1.5], [/^(music|musical_instrument|sports|outdoor|pet|stationery|gift|craft|photo|optician|tattoo)$/, "shop", 1.5]]);
}
// the same kinds in the words of Overture Maps
const OVER = [[/^hospital$/, "hospital"], [/^police_station$/, "police"], [/^(art_gallery)$/, "gallery"], [/^museum$|_museum$/, "museum"], [/^movie_theater$/, "cinema"], [/^(theatre_venue|music_venue)$/, "concert"], [/^dance_club$/, "club"], [/^(pub|bar|cocktail_bar|wine_bar|beer_bar|lounge|brewery)$/, "bar"], [/^(doner_kebab_restaurant)$/, "kebab"], [/^(fast_food_restaurant|friterie|ice_cream_shop)$/, "fastfood"], [/^(cafe|coffee_shop|tea_room)$/, "coffeeshop"], [/^(bakery)$/, "bakery"], [/^(sandwich_shop|breakfast_and_brunch_restaurant|delicatessen)$/, "lunch"], [/_restaurant$|^restaurant$|^pizzeria$/, "restaurant"], [/^chocolatier$|^candy_store$/, "chocolate"], [/^(butcher_shop|cheese_shop|liquor_store|produce_store|seafood_market)$/, "deli"], [/^(second_hand_store|antique_store)$/, "thrift"], [/clothing_store$|^shoe_store$|^fashion_boutique$/, "clothing"], [/^bookstore$/, "bookstore"], [/^(bike_store)$/, "bikes"], [/^(furniture_store|home_goods_store|carpet_store)$/, "interior"], [/^(flowers_and_gifts_store|nursery_and_gardening_store)$/, "flowers"], [/^(toy_store|arts_crafts_and_hobby_store)$/, "nerd"], [/^(electronics_store|computer_store|mobile_phone_store)$/, "electronics"], [/^hardware_store$|^building_supply_store$/, "hardware"], [/^pharmacy$/, "pharmacy"], [/^hotel$/, "hotel"], [/^gym$|^yoga_studio$/, "gym"], [/^(sporting_goods_store|pet_store)$/, "shop"]];
const NO = /yeshiv|jeshiv|cheider|chass?id|school\b|college\b|parochi|jeugd|scouts|chiro\b|\bksa\b|buurthuis|asiel|opvang|vluchthuis|abortus|erotic|\bsex|sauna|escort|cannabis|\bcbd\b|privé|private|stolperstein|dropped pin|[\u0590-\u05ff]/i;
const GENERIC = /^(atm|cash|geldautomaat|bancontact|parking|p|parkeerplaats|speeltuin(tje)?|speelplein(tje)?|speelveld|speelbos|speelplaats|playground|plaine de jeux|park|parc|garden|tuin|jardin|basketbal(veld|plein)?|voetbalveld|petanque|sporthal|sportveld|turnzaal|nachtwinkel|night ?shop|apotheek|pharmacie|bakkerij|boulangerie|frituur|friterie|restaurant|cafe|café|bar|snack|kunstwerk|monument|oorlogsmonument|bunker|kerkhof|begraafplaats|cimetière|bibliotheek|bibliothèque|politie|police|kiosk|kapel|chapelle|kerk|fontein|standbeeld|hotel|fitness|skatepark|[a-z]?\d+|.{1,2})$/i;
const RARE = new Set(["hospital", "police", "atm", "museum", "library", "cinema", "pool", "zoo", "skatepark", "marina", "worship", "train", "cemetery", "fort", "mall", "fishing", "concert"]);
const REL = { christian: "church", muslim: "mosque", jewish: "synagogue", hindu: "temple", sikh: "temple", jain: "temple", buddhist: "pagoda" };
const faithOf = (t) => (/orthodox/.test(t.denomination || "") && t.religion === "christian" ? "orthodox" : t.building === "cathedral" ? "cathedral" : REL[t.religion]);
const KEEP = ["shop", "amenity", "tourism", "leisure", "historic", "cuisine", "sport", "clothes", "memorial", "artwork_type", "takeaway", "delivery", "outdoor_seating", "internet_access", "wheelchair", "fee", "phone", "contact:phone", "parking"];
const keep = (t) => Object.fromEntries(KEEP.filter((k) => t[k] && !/kosher|jewish|halal/i.test(t[k])).map((k) => [k.replace("contact:", ""), String(t[k]).slice(0, 80)]));
const site = (w) => { if (!w) return ""; w = w.split(/[; ]/)[0]; if (!/^https?:/.test(w)) w = "https://" + w; return cleanPlace({ website: w }).errors.length || w.length > 160 ? "" : w; };
const address = (t) => (t["addr:street"] && t["addr:housenumber"] ? [`${t["addr:street"]} ${t["addr:housenumber"]}`, [t["addr:postcode"], t["addr:city"]].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "");
const overAddress = (x) => (x.a && /\d/.test(x.a) ? [x.a, [x.pc, x.lo].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "");
const names = (t) => ["name", "name:nl", "name:en", "name:fr", "brand", "alt_name", "official_name", "operator", "short_name"].flatMap((k) => (t[k] || "").split(";")).filter(Boolean);

// ---------- 1. her own places ----------
let all = JSON.parse(fs.readFileSync("src/seed.json", "utf8")).filter((p) => !p.street);
const NOISE = new Set("the de het t s van in en and a of le la les du des der bv bvba nv sa srl antwerpen antwerp anvers gent ghent gand mechelen malines brussel brussels bruxelles borgerhout deurne wijnegem berchem wilrijk merksem apotheek pharmacy pharmacie parking garage parkeergarage car park cemetery begraafplaats kerkhof nachtwinkel nachtshop night shop winkel store dagwinkel avondwinkel restaurant resto cafe bar pub bakkerij bakery boulangerie museum musee club frituur snack supermarket supermarkt kosher jewellery jewelry jewels diamond diamonds juwelier koffie coffee hospital ziekenhuis church kerk eglise sint saint st center centre centrum place plein jeweler".split(" "));
const core = (s) => norm(s).split(" ").filter((w) => !NOISE.has(w));
const alike = (a, b) => { if (similarity(a, b) >= 0.9) return 3; const x = core(a), y = core(b), p = x.join(""), q = y.join(""), share = x.filter((w) => w.length > 2 && y.includes(w)).join("").length; return p.length > 2 && p === q ? 3 : share >= 4 && share >= 0.6 * Math.min(p.length, q.length) && share >= 0.4 * p.length ? 2 : 0; };
const WIDE = new Set(["park", "zoo", "cemetery", "fort", "airport", "mall", "sport", "hospital", "fishing", "parking", "monument", "museum", "pool", "train"]);
const groups = { food: new Set(["restaurant", "lunch", "fastfood", "kebab", "bakery", "coffeeshop", "coffeestore", "bar", "club", ...KITCHENS]) }; groups.shop = new Set(["shop", "clothing", "designer", "thrift", "electronics", "nerd", "diamond", "bookstore", "hardware", "kruidvat", "supermarket", "nightshop", "mall", "bakery", "coffeestore", "market", "deli", "chocolate", "interior", "flowers", "bikes", "gallery", "lunch", "fastfood"]);
const fits = (p, cat) => !cat || p.cats.some((c) => c === cat || (groups.food.has(c) && groups.food.has(cat)) || (groups.shop.has(c) && groups.shop.has(cat)) || (WIDE.has(c) && WIDE.has(cat)));
const overCat = (x) => OVER.find(([re]) => re.test(x.k || x.b || ""))?.[1];
const fillIn = (p, s) => { let n = 0; for (const k of ["address", "hours", "website"]) if (!p[k] && s[k]) { p[k] = s[k]; n++; } if (s.phone && !p.tags?.phone) { p.tags = { ...p.tags, phone: s.phone }; n++; } return n; };
const mine = { total: 0, was: 0, confirmed: 0, details: 0, shut: [], open: [] };
for (const p of all.filter(inZone)) {
  mine.total++; if (p.result === "confirmed" && !p.second) mine.was++;
  const max = p.cats.some((c) => WIDE.has(c)) ? 400 : 120; let best = null, second = null;
  for (const e of osm.near(p)) { const d = metres(p, e); if (d > max) continue; const k = kind(e.tags)?.[0]; if (!fits(p, k)) continue; const s = `${e.type}/${e.id}` === p.osm ? 9 : Math.max(0, ...names(e.tags).map((n) => alike(p.name, n))); if (s && (!best || s * 150 - d > best.v)) best = { e, v: s * 150 - d }; }
  for (const x of ovt.near(p)) { const d = metres(p, x); if (d > max) continue; if (!fits(p, overCat(x))) continue; const s = alike(p.name, x.n); if (s && (!second || s * 150 - d + x.cf * 50 > second.v)) second = { x, v: s * 150 - d + x.cf * 50 }; }
  let got = 0;
  if (best) { const t = best.e.tags; got += fillIn(p, { address: address(t), hours: (t.opening_hours || "").slice(0, 300), website: site(t.website || t["contact:website"]), phone: (t.phone || t["contact:phone"] || "").slice(0, 80) }); if (p.result !== "confirmed") Object.assign(p, { result: "confirmed", osm: `${best.e.type}/${best.e.id}`, second: 1 }); p.tags = { ...keep(t), ...p.tags }; p.checkedAt = now; }
  if (second) { const x = second.x; if (/permanently/.test(x.st || "") && !best) mine.shut.push(p.name); else { got += fillIn(p, { address: overAddress(x), website: site(x.w), phone: x.ph || "" }); if (p.result !== "confirmed" && x.cf >= 0.6) Object.assign(p, { result: "confirmed", osm: `overture/${x.id}`, second: 1, checkedAt: now }); } }
  if (p.cats.includes("restaurant") && !p.cats.some((c) => KITCHENS.includes(c))) { const k = kitchen(p.tags || {}, p.name) || (second && kitchen({ cuisine: second.x.k })); if (k) p.cats = [k, ...p.cats]; }
  if (got) mine.details++; if (p.result === "confirmed") mine.confirmed++; else mine.open.push(p.name);
}

// ---------- 2. OpenStreetMap ----------
const DX = 0.0057, DY = 0.0036, PER = 11, block = (p) => `${Math.floor(p.lng / DX)},${Math.floor(p.lat / DY)}`, count = new Map(), perCat = new Map(), placed = grid(), known = new Set(all.map((p) => p.osm).filter(Boolean)), by = {};
const put = (p) => { const b = block(p); count.set(b, (count.get(b) || 0) + 1); perCat.set(b + p.cats[0], (perCat.get(b + p.cats[0]) || 0) + 1); placed.add(p); };
all.filter(inZone).forEach(put);
const closest = (g, e, max) => g.near(e).map((x) => [metres(x, e), x]).filter(([d]) => d < max).sort((a, b) => a[0] - b[0])[0]?.[1].tags.name;
const list = [];
for (const e of els) {
  const t = e.tags, k = kind(t); if (!k || t.highway) continue; const cat = k[0];
  if (/^(private|no)$/.test(t.access || "") || t.disused === "yes" || t.memorial === "stolperstein" || t.memorial === "plaque" || (t.end_date && /^\d/.test(t.end_date)) || t.parking === "street_side" || t["building"] === "ruins") continue;
  let name = (t["name:nl"] && /^(monument|park|museum|cemetery|train|library|police|hospital|worship)$/.test(cat) ? t["name:nl"] : t.name || "").trim();
  if (cat === "atm") name = t.operator || t.brand || t.network || t.name || ""; // a cash machine is known by its bank
  if (cat === "police" && (!name || GENERIC.test(name))) name = t.operator || "";
  if (cat === "skatepark" && (!name || GENERIC.test(name))) { const w = closest(parks, e, 260) || closest(streets, e, 220); if (w) name = `Skatepark ${w}`; } // without a name of its own it takes that of its park or street
  if (!name || name.length > 60 || GENERIC.test(name) || NO.test(`${name} ${t.amenity} ${t.shop} ${t.description || ""} ${t.community_centre || ""}`) || (cat === "worship" && !faithOf(t))) continue;
  const score = k[1] * 2 + (t.wikidata || t.wikipedia ? 5 : 0) + (t.website || t["contact:website"] ? 2 : 0) + (t.opening_hours ? 2 : 0) + (address(t) ? 1 : 0) + (t.cuisine ? 1 : 0) + (t.phone || t["contact:phone"] ? 0.5 : 0) + (e.type !== "node" ? 0.5 : 0);
  if (score < 7 && !RARE.has(cat)) continue;
  list.push({ e, t, cat, name, score });
}
list.sort((a, b) => b.score - a.score || a.e.id - b.e.id);
const taken = (e, name, cat) => placed.near(e).some((p) => { const d = metres(p, e); return d < 6 || (d < (cat === "atm" ? 40 : 300) && (norm(p.name) === norm(name) || (alike(p.name, name) >= 2 && d < 150) || similarity(p.name, name) >= 0.9)) || (cat === "worship" && p.cats.includes("worship") && d < 45) || (["hospital", "train", "skatepark", "marina"].includes(cat) && p.cats.includes(cat) && d < 120); });
function add(p, cat) { if (cleanPlace(Object.fromEntries(FIELDS.filter((k) => k in p).map((k) => [k, p[k]])), { create: true }).errors.length) return; all.push(p); put(p); by[cat] = (by[cat] || 0) + 1; }
for (const { e, t, cat, name } of list) {
  const id = `${e.type}/${e.id}`, b = block(e), free = RARE.has(cat); if (known.has(id) || (!free && (count.get(b) || 0) >= PER)) continue;
  const k = cat === "restaurant" ? kitchen(t, name) : cat === "fastfood" && /burger/i.test(`${t.cuisine} ${name}`) ? "burger" : null, first = k || cat;
  if (!free && (perCat.get(b + first) || 0) >= 3) continue; if (taken(e, name, cat)) continue;
  known.add(id);
  const p = { name, cats: k ? [k, cat] : [cat], lat: +e.lat.toFixed(5), lng: +e.lng.toFixed(5), address: address(t), website: site(t.website || t["contact:website"]), hours: cat === "worship" ? "" : (t.opening_hours || "").slice(0, 300), result: "confirmed", osm: id, tags: cat === "worship" ? { faith: faithOf(t) } : keep(t), checkedAt: now, added: 1, street: 1 };
  for (const f of ["address", "website", "hours"]) if (!p[f]) delete p[f]; add(p, cat);
}
const fromOsm = all.length;
// ---------- 3. what only Overture Maps knows ----------
over.sort((a, b) => b.cf - a.cf || (a.id < b.id ? -1 : 1));
for (const x of over) {
  const cat = overCat(x); if (!cat || /closed/.test(x.st || "") || x.n.length > 60 || GENERIC.test(x.n.trim()) || NO.test(x.n) || /\b(bv|nv|bvba|srl|sprl|vzw|asbl|comm\.?v|sa)\b/i.test(x.n)) continue;
  const sources = (x.ds || []).filter((d) => d !== "Overture"), must = cat === "hospital" || cat === "police", addr = overAddress(x), web = site(x.w);
  if (sources.length < 2 || x.cf < 0.85 || !addr || (!web && !must) || (must && !/politie|police|ziekenhuis|hospital|kliniek|clinique|h[ôo]pital|\baz\b|\buz/i.test(x.n))) continue;
  const b = block(x); if (!must && (count.get(b) || 0) >= 5) continue; const k = cat === "restaurant" ? kitchen({ cuisine: x.k }, x.n) : null; if ((perCat.get(b + (k || cat)) || 0) >= 2 && !must) continue; if (taken(x, x.n, cat)) continue;
  add({ name: x.n.trim(), cats: k ? [k, cat] : [cat], lat: +(+x.lat).toFixed(5), lng: +(+x.lng).toFixed(5), address: addr, ...(web ? { website: web } : {}), result: "confirmed", osm: `overture/${x.id}`, tags: x.ph ? { phone: x.ph } : {}, checkedAt: now, added: 1, street: 1 }, `${cat} (Overture)`);
}
const fromOver = all.length - fromOsm;

// ---------- 4. quarters known for their culture, by the name people use, at the street they are known for ----------
const Q = [["Chinatown Antwerpen", "Van Wesenbekestraat", 4.42, 51.22], ["Diamantwijk", "Hoveniersstraat", 4.419, 51.215], ["Joodse wijk Antwerpen", "Lange Kievitstraat", 4.424, 51.212], ["Turnhoutsebaan, Borgerhout", "Turnhoutsebaan", 4.437, 51.215], ["Handelsstraat, Seefhoek", "Handelsstraat", 4.43, 51.226], ["Driekoningenstraat, Berchem", "Driekoningenstraat", 4.43, 51.197], ["Matongé", "Chaussée de Wavre - Waverse Steenweg", 4.364, 50.837], ["Brabantstraat", "Rue de Brabant - Brabantstraat", 4.361, 50.863], ["Klein Anatolië", "Chaussée de Haecht - Haachtsesteenweg", 4.37, 50.861], ["Marollen", "Rue Blaes - Blaesstraat", 4.348, 50.838], ["Sleepstraat", "Sleepstraat", 3.727, 51.062], ["Patershol", "Kraanlei", 3.724, 51.057]];
for (const [name, street, lng, lat] of Q) { const s = els.filter((e) => e.tags.highway && e.tags.name === street && metres(e, { lng, lat }) < 1500).map((e) => [metres(e, { lng, lat }), e]).sort((a, b) => a[0] - b[0])[0]; if (!s) { console.log("quarter: street not found", name); continue; } const line = s[1].line || [[s[1].lng, s[1].lat]], [x, y] = line[line.length >> 1]; add({ name, cats: ["quarter"], lat: +y.toFixed(5), lng: +x.toFixed(5), result: "confirmed", osm: `${s[1].type}/${s[1].id}`, tags: {}, checkedAt: now, added: 1, street: 1 }, "quarter"); }
fs.writeFileSync("src/seed.json", "[\n" + all.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");
const z = all.filter(inZone); console.log("her places", { ...mine, open: mine.open.length, shut: mine.shut }, "\nstill open:", mine.open.join(" | ").slice(0, 3000), "\nadded", by, "from Overture", fromOver, "\non the map", z.length, "confirmed", z.filter((p) => p.result === "confirmed").length, "blocks", count.size);
const c = {}; for (const p of z) for (const k of p.cats) c[k] = (c[k] || 0) + 1; console.log(JSON.stringify(c)); console.log("faiths", JSON.stringify(z.filter((p) => p.cats.includes("worship")).reduce((m, p) => ({ ...m, [p.tags.faith]: (m[p.tags.faith] || 0) + 1 }), {})));
