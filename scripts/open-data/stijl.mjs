// The building style of every piece: which printed front it gets on the map (site/js/gevels.js draws them, same numbers).
// DATA: height, footprint, shared corners with the neighbours; OpenStreetMap building kind, start_date, architecture, material, levels; school, hospital and industrial grounds; shops inside the footprint; years in EUBUCCO.
// DEDUCTION: everything else. No source knows the front of each house, and only about 1 in 500 has a known year, so the year is that of the nearest houses with a known year, or else of the ring of the city.
// EUBUCCO's own kinds are partly a guess of that project (type_source = estimated); they count last, and as a guess.
export const STYLES = ["rijhuis", "oud", "neoklassiek", "belle-epoque", "flat", "kantoor", "industrie", "school", "kerk", "loods", "woning"]; // 0..10: interwar terrace, medieval and renaissance, plastered town house, belle epoque, post-war flats, glass office, industry, school and public, church, shed and garage, house after 1950
const KX = 70, KY = 111.32, hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const PRAY = /^(church|cathedral|basilica|chapel|monastery|convent|synagogue|temple|mosque|shrine)$/, PUBLIC = /^(school|kindergarten|university|college|hospital|public|civic|government|townhall|fire_station|train_station|sports_centre|sports_hall|library|museum|dormitory)$/, WORKS = /^(industrial|warehouse|hangar|manufacture|factory|supermarket|depot|storage_tank|silo)$/;
const SMALL = /^(shed|garage|garages|carport|roof|service|farm_auxiliary|barn|stable|cowshed|sty|greenhouse|hut|cabin|container|static_caravan|allotment_house|bunker|transformer_tower|shelter|toilets|kiosk|boathouse)$/, FLATS = /^(apartments|hotel)$/, HOUSE = /^(house|detached|semidetached_house|terrace|bungalow|residential|farm|villa|presbytery)$/;
const ARCH = [[/art_nouveau|eclectic|neo.?renaissance|neo.?flemish|beaux|second_empire|neo.?rom|neo.?byz|swiss/, 3], [/neo.?goth/, 3], [/classicism|classical|rococo|empire|neo.?baroque/, 2], [/baroque|gothic|renaissance|romanesque|medieval/, 1], [/art_deco|new_objectivity|amsterdam|streamline|cottage/, 0], [/modern|functional|brutal|international|contemporary|expo/, 5]];

/** "1905", "C17", "late C16", "1870s", "~1850", "1880..1890" -> a year; anything else 0. */
export function year(s) {
  if (!s) return 0; s = String(s); const c = /C(\d{2})/.exec(s); if (c) return c[1] * 100 - 50 + (/early/.test(s) ? -35 : /late/.test(s) ? 35 : 0);
  const y = +(/(?:^|[^\d-])(1\d{3}|20[0-2]\d)(?!\d)/.exec(" " + s)?.[1] || 0); return y && /^\D*\d{4}s/.test(s) ? y + 5 : y;
}

/**
 * One building -> [style, the kind of source that decided].
 * b: h, a (m2), touch (neighbours it shares a corner with), kind, arch, material, colour (OSM tags), year (known) or 0, near (years of the neighbours, a deduction) or 0, ring (0 old centre, 1 town of the 19th century, 2 between the wars, 3 further out, 4 a quarter of after the war), campus, works, guess (EUBUCCO subtype), floors, pid.
 */
export function judge(b) {
  const { h, a, touch = 0, kind = "", guess = "", ring = 3 } = b, floors = b.floors || h / 3, old = ring === 0 && touch && a < 300 && h < 30 && !b.floors, flat = !old && (floors >= 6.5 || h >= 19 || (h >= 14 && a >= 450)), arch = ARCH.find(([r]) => b.arch && r.test(b.arch))?.[1];
  if (PRAY.test(kind)) return [8, "osm kind"]; if (SMALL.test(kind) && !(a > 400 && h > 5)) return [9, "osm kind"]; if (kind === "castle") return [1, "osm kind"];
  if (arch !== undefined) return [arch === 5 && (FLATS.test(kind) || HOUSE.test(kind)) ? (flat || a > 300 ? 4 : 10) : arch, "osm architecture"];
  const age = b.year, past = (y, why) => [y < 1720 ? 1 : y < 1885 ? (y < 1850 && /brick|stone/.test(b.material || "") ? 1 : 2) : y < 1919 ? (h < 7.5 && ring > 0 ? 0 : 3) : y < 1950 ? 0 : flat || (h >= 11 && a >= 300) ? 4 : 10, why]; // workers' houses of two low floors had plain brick fronts
  if (PUBLIC.test(kind)) return [h >= 30 ? 5 : 7, "osm kind"]; if (WORKS.test(kind) || SMALL.test(kind)) return [6, "osm kind"]; if (/glass/.test(b.material || "")) return [5, "osm material"];
  if (kind === "office" || kind === "commercial" || kind === "retail") return age && age < 1950 ? past(age, "known year") : kind !== "office" && h < 9 && a > 400 ? [6, "osm kind"] : kind === "office" || h >= 14 ? [5, "osm kind"] : past(b.near || 1965, b.near ? "year of neighbours" : "ring of the city");
  if (age) return FLATS.test(kind) && age >= 1950 ? [4, "known year"] : age >= 1960 && !HOUSE.test(kind) && h >= 20 && guess !== "apartment" ? [5, "known year"] : past(age, "known year");
  if (FLATS.test(kind) && (ring > 1 || h >= 16 || a >= 300)) return [4, "osm kind"];
  if (!HOUSE.test(kind) && !FLATS.test(kind)) {
    if (b.campus && a > 60) return [h >= 30 ? 5 : 7, "osm grounds"]; if (b.works && a > 60) return h >= 16 && a < 4000 ? [5, "form"] : [6, "osm grounds"];
    if (h < 4.6 && a < 120) return [9, "form"];
    if (h >= 30) return guess === "apartment" ? [4, "guess of EUBUCCO"] : [5, "form"];
    if (guess === "public") return [7, "guess of EUBUCCO"]; if (guess === "agricultural") return [a > 250 ? 6 : 9, "guess of EUBUCCO"];
    if (guess === "industrial" || guess === "commercial") { if (h < 11 && a > 350) return [6, "guess of EUBUCCO"]; if (guess === "commercial" && h >= 14 && a > 350) return [5, "guess of EUBUCCO"]; }
    if (a > 900 && h < 13) return [6, "form"]; if (guess === "others" && !touch && h < 5) return [9, "form"];
  }
  if (flat) return [h >= 30 && guess && guess !== "apartment" && !HOUSE.test(kind) ? 5 : 4, "form"];
  // a house without a year: the neighbours, else the ring; no street is all one year, so each one shifts a little
  // (`old` above: a tall narrow house in an old centre is a tall old house, not a block of flats)
  const v = hash(b.pid || 0, 3) - 0.5, loose = touch === 0 && ring > 1; if (b.near) return past(b.near + v * (ring ? 40 : 120), "year of neighbours");
  return past([1800, 1893, 1932, loose ? 1975 : 1936, 1965][ring] + v * [260, 70, 34, loose ? 40 : 30, 20][ring], "ring of the city");
}
export const style = (b) => judge(b)[0];

// The rings are a deduction, drawn by hand along the old walls (Leien, Vijfhoek, vesten), and so are the widths in km of what was built around them before 1914 and before 1940.
const CITIES = [
  [[[4.3975, 51.229], [4.4145, 51.229], [4.417, 51.22], [4.4125, 51.2135], [4.4065, 51.2095], [4.4015, 51.2115], [4.3945, 51.2135], [4.3905, 51.215], [4.3955, 51.2215]], 1.7, 4.2],
  [[[4.3585, 50.8557], [4.366, 50.854], [4.3691, 50.85], [4.3695, 50.8455], [4.3645, 50.8405], [4.3615, 50.838], [4.356, 50.836], [4.3434, 50.8335], [4.3385, 50.8375], [4.3365, 50.845], [4.3385, 50.8495], [4.346, 50.857], [4.3505, 50.8585]], 2, 4.5],
  [[[4.4741, 51.0213], [4.481, 51.0205], [4.4875, 51.023], [4.4905, 51.027], [4.4875, 51.0315], [4.481, 51.0335], [4.474, 51.0315], [4.4695, 51.0265]], 0.6, 1.8],
  [[[3.7115, 51.0615], [3.722, 51.0635], [3.734, 51.063], [3.7395, 51.056], [3.7375, 51.048], [3.7335, 51.0405], [3.7245, 51.0395], [3.7185, 51.045], [3.7145, 51.052]], 1.1, 2.6]];
export function ringOf(x, y) {
  if (x < 4.3915 && x > 4.34 && y > 51.205 && y < 51.24) return 4; // Linkeroever: houses only since the tunnels of 1933
  let best = 3; for (const [p, near, far] of CITIES) { if (Math.hypot((x - p[0][0]) * KX, (y - p[0][1]) * KY) > far + 4) continue; let hit = false, d = 99;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], [bx, by] = p[i]; if (ay > y !== by > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) hit = !hit; const ux = (bx - ax) * KX, uy = (by - ay) * KY, vx = (x - ax) * KX, vy = (y - ay) * KY, t = Math.max(0, Math.min(1, (ux * vx + uy * vy) / (ux * ux + uy * uy))); d = Math.min(d, Math.hypot(vx - ux * t, vy - uy * t)); }
    best = Math.min(best, hit ? 0 : d < near ? 1 : d < far ? 2 : 3); } return best;
}

/**
 * Map pid -> style for all pieces; .shops = Set of pids with a shop or café inside, .count and .sources = totals.
 * keep: also give the rows themselves (.rows), to look at.
 * c: an open connection to b.duckdb with spatial loaded (read only is fine: it only makes temporary tables). duck: the folder with eub/, building.parquet and, if it is there, osm.duckdb (step 4: every building with its tags, also those without a name).
 */
export async function styles(c, { app = "C:/julie-toussaint-portfolio/apps/los-antwerpos", duck = "../duck", log = () => {}, keep = false } = {}) {
  const run = (s) => c.run(s), T = (k) => `tags['${k}']`, tags = `${T("building")} b, ${T("start_date")} sd, ${T("building:architecture")} ar, ${T("building:material")} mt, ${T("building:levels")} lv`, ring = (l) => `ST_MakeValid(ST_GeomFromText('POLYGON((' || array_to_string(list_transform(${l}, lambda p: p[1] || ' ' || p[2]), ',') || '))'))`;
  await run(`CREATE OR REPLACE TEMP TABLE s_el AS SELECT * FROM read_ndjson('${app}/data/open/osm.jsonl', columns = {type: 'VARCHAR', id: 'BIGINT', lng: 'DOUBLE', lat: 'DOUBLE', tags: 'MAP(VARCHAR, VARCHAR)', line: 'DOUBLE[][]', lines: 'DOUBLE[][][]'}) WHERE ${T("highway")} IS NULL`); log("osm.jsonl");
  // points that say something about the building they stand in
  await run(`CREATE OR REPLACE TEMP TABLE s_pt AS SELECT lng x, lat y, ${tags} FROM s_el WHERE ${T("building")} IS NOT NULL`);
  let all = true; try { await run(`ATTACH '${duck}/osm.duckdb' AS s_osm (READ_ONLY)`); } catch { all = false; log("no osm.duckdb: only buildings with a name or a use"); }
  if (all) { await run(`CREATE OR REPLACE TEMP TABLE s_w AS SELECT id, refs, ${tags} FROM s_osm.w WHERE ${T("building")} IS NOT NULL AND (${T("building")} <> 'yes' OR ${T("start_date")} IS NOT NULL OR ${T("building:architecture")} IS NOT NULL OR ${T("building:levels")} IS NOT NULL OR ${T("building:material")} IS NOT NULL)`);
    await run("INSERT INTO s_pt SELECT x, y, b, sd, ar, mt, lv FROM (SELECT u.id, avg(n.lon) x, avg(n.lat) y FROM (SELECT id, unnest(refs[2:]) ref FROM s_w) u JOIN s_osm.n n ON n.id = u.ref GROUP BY u.id) JOIN s_w USING (id)"); await run("DETACH s_osm"); } log("osm buildings");
  await run("CREATE OR REPLACE TEMP TABLE s_tag AS SELECT p.pid, coalesce(max(b) FILTER (WHERE b <> 'yes'), max(b)) b, max(sd) sd, max(ar) ar, max(mt) mt, max(TRY_CAST(lv AS DOUBLE)) lv FROM s_pt JOIN pcs p ON ST_Contains(p.g, ST_Point(s_pt.x, s_pt.y)) GROUP BY p.pid"); log("tags on pieces");
  // grounds of schools and hospitals (1) and of industry and ports (2)
  await run(`CREATE OR REPLACE TEMP TABLE s_gr AS SELECT k, ${ring("l")} g FROM (SELECT CASE WHEN regexp_matches(coalesce(${T("amenity")}, ''), '^(school|kindergarten|university|college|hospital)$') THEN 1 ELSE 2 END k, unnest(CASE WHEN line IS NOT NULL THEN [line] ELSE lines END) l FROM s_el WHERE ${T("building")} IS NULL AND (regexp_matches(coalesce(${T("amenity")}, ''), '^(school|kindergarten|university|college|hospital)$') OR regexp_matches(coalesce(${T("landuse")}, ''), '^(industrial|port|harbour|railway)$'))) WHERE len(l) > 3 AND l[1] = l[-1]`);
  await run("CREATE OR REPLACE TEMP TABLE s_in AS SELECT p.pid, min(s_gr.k) k FROM pcs p JOIN s_gr ON ST_Contains(s_gr.g, ST_Point(p.x, p.y)) GROUP BY p.pid"); log("grounds");
  await run(`CREATE OR REPLACE TEMP TABLE s_sh AS SELECT DISTINCT p.pid FROM s_el e JOIN pcs p ON ST_Contains(p.g, ST_Point(e.lng, e.lat)) WHERE coalesce(e.${T("shop")}, 'vacant') NOT IN ('no', 'vacant') OR regexp_matches(coalesce(e.${T("amenity")}, ''), '^(restaurant|cafe|bar|pub|fast_food|ice_cream|bank|pharmacy)$')`); log("shops");
  // row house or not: houses that share a corner, to about a metre
  await run("CREATE OR REPLACE TEMP TABLE s_co AS SELECT DISTINCT pid, round(ST_X(pt) * 100000)::INT vx, round(ST_Y(pt) * 160000)::INT vy FROM (SELECT pid, unnest(ST_Dump(ST_Points(g))).geom pt FROM pcs WHERE h > 4.5 AND NOT part)");
  await run("CREATE OR REPLACE TEMP TABLE s_to AS SELECT a.pid, count(DISTINCT b.pid) n FROM s_co a JOIN s_co b USING (vx, vy) WHERE a.pid <> b.pid GROUP BY a.pid"); log("neighbours");
  const rows = [], res = await c.stream(`SELECT p.pid::INT, p.grp, p.h::DOUBLE, p.a::DOUBLE, p.part, p.x, p.y, coalesce(t.n, 0)::INT, o.b, o.sd, o.ar, o.mt, coalesce(o.lv, f.num_floors, 0)::DOUBLE, i.k::INT, e.subtype, coalesce(e.construction_year, 0)::INT FROM pcs p LEFT JOIN s_to t USING (pid) LEFT JOIN s_tag o USING (pid) LEFT JOIN s_in i USING (pid) LEFT JOIN '${duck}/eub/*.parquet' e ON e.id = p.grp LEFT JOIN '${duck}/building.parquet' f ON f.id = p.grp`);
  for (;;) { const ch = await res.fetchChunk(); if (!ch || !ch.rowCount) break; for (const [pid, grp, h, a, part, x, y, touch, b, sd, ar, mt, lv, k, guess, ey] of ch.getRows()) rows.push({ pid, grp, h, a, part, x, y, touch, kind: !b || b === "yes" ? "" : b, arch: ar || "", material: mt || "", floors: lv, campus: k === 1, works: k === 2, guess: guess || "", year: year(sd) || ey, ring: ringOf(x, y) }); } log(`${rows.length} pieces`);
  // the years that are known, in squares of about 200 m; churches and castles say nothing about the houses around them
  const CELL = 0.2, cells = new Map(), at = (x, y) => `${Math.floor((x * KX) / CELL)},${Math.floor((y * KY) / CELL)}`; for (const r of rows) if (r.year > 1000 && !r.part && !PRAY.test(r.kind) && !PUBLIC.test(r.kind) && r.kind !== "castle") { const k = at(r.x, r.y); cells.has(k) ? cells.get(k).push(r) : cells.set(k, [r]); }
  /** The middle year of the (at most) five nearest houses with a year within 200 m; fewer than three is no answer. */
  const around = (r) => { const cx = Math.floor((r.x * KX) / CELL), cy = Math.floor((r.y * KY) / CELL), l = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cells.get(`${cx + i},${cy + j}`) || []) { const d = Math.hypot((q.x - r.x) * KX, (q.y - r.y) * KY); if (d < CELL) l.push([d, q.year]); } if (l.length < 3) return 0; const y = l.sort((p, q) => p[0] - q[0]).slice(0, 5).map((p) => p[1]).sort((p, q) => p - q); return y[y.length >> 1]; };
  const out = new Map(), count = STYLES.map(() => 0), sources = {}, main = new Map(); for (const r of rows) if (!r.part && !(main.get(r.grp)?.a > r.a)) main.set(r.grp, r);
  const say = (r) => { if (!r.year) r.near = around(r); return judge(r); }; for (const r of rows) { const m = r.part && main.get(r.grp), [s, why] = say(m || r); out.set(r.pid, s); if (r.a > 20 || r.part) { count[s]++; const k = m ? "part of a building" : why; sources[k] = (sources[k] || 0) + 1; } } // towers and wings look like the building they belong to
  out.shops = new Set((await (await c.run("SELECT pid::INT FROM s_sh")).getRows()).map((r) => r[0])); out.count = Object.fromEntries(STYLES.map((s, i) => [s, count[i]])); out.sources = sources; if (keep) out.rows = rows; log("styles"); return out;
}
