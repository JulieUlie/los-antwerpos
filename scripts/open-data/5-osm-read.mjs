import { DuckDBInstance } from "@duckdb/node-api"; import fs from "node:fs";
import { inZone } from "file:///C:/julie-toussaint-portfolio/apps/los-antwerpos/site/js/zone.js";
const OUT = "C:/julie-toussaint-portfolio/apps/los-antwerpos/data/open";
const c = await (await DuckDBInstance.create("osm.duckdb")).connect(); await c.run("SET memory_limit='8GB'"); console.time("t");
const q = async (s) => (await (await c.run(s)).getRowObjectsJson());
const KEYS = ["shop", "amenity", "tourism", "leisure", "historic", "office", "craft", "railway", "public_transport", "aeroway", "healthcare", "man_made", "natural", "landuse", "waterway", "seamark:type", "generator:source", "industrial", "place", "building", "highway", "parking_space", "mooring"];
// building and highway alone are far too many: those only count with a name
const some = `len(list_intersect(map_keys(tags), ['shop','amenity','tourism','leisure','historic','craft','railway','public_transport','aeroway','healthcare','man_made','natural','landuse','industrial','mooring','generator:source'])) > 0 OR (tags['name'] IS NOT NULL AND (tags['building'] IS NOT NULL OR tags['place'] IS NOT NULL OR tags['highway'] IS NOT NULL OR tags['office'] IS NOT NULL))`;
const obj = (t) => (Array.isArray(t) ? Object.fromEntries(t.map((x) => [x.key, x.value])) : t);
const out = [];
for (const x of await q(`SELECT id, lat, lon, tags FROM n WHERE tags IS NOT NULL AND (${some})`)) { const e = { type: "node", id: +x.id, lat: +x.lat, lng: +x.lon, tags: obj(x.tags) }; if (e.tags.natural !== "tree" && inZone(e)) out.push(e); } console.timeLog("t", "nodes", out.length);
await c.run(`CREATE OR REPLACE TABLE wi AS SELECT id, tags, refs FROM w WHERE tags IS NOT NULL AND (${some})`);
await c.run(`CREATE OR REPLACE TABLE wr AS SELECT r.id rid, unnest(refs) wid, unnest(ref_types)::VARCHAR rt, unnest(ref_roles) role FROM r WHERE tags['type'] IN ('multipolygon','boundary','site') AND (${some})`);
await c.run("CREATE OR REPLACE TABLE wneed AS SELECT id, refs FROM wi UNION SELECT id, refs FROM w WHERE id IN (SELECT wid FROM wr WHERE rt='way')");
await c.run("CREATE OR REPLACE TABLE wp AS SELECT u.id, list([round(n.lon,6), round(n.lat,6)] ORDER BY u.i) pts FROM (SELECT id, unnest(refs) ref, generate_subscripts(refs,1) i FROM wneed) u JOIN n ON n.id=u.ref GROUP BY u.id"); console.timeLog("t", "lines");
const mid = (p) => { const a = p[0], z = p.at(-1), q = a[0] === z[0] && a[1] === z[1] && p.length > 1 ? p.slice(1) : p; return { lng: q.reduce((s, x) => s + x[0], 0) / q.length, lat: q.reduce((s, x) => s + x[1], 0) / q.length }; };
for (const x of await q("SELECT wi.id, tags, pts FROM wi JOIN wp USING (id)")) { const m = mid(x.pts); if (inZone(m)) out.push({ type: "way", id: +x.id, ...m, tags: obj(x.tags), line: x.pts }); } console.timeLog("t", "ways", out.length);
const wp = new Map(); for (const x of await q("SELECT wr.rid, wr.role, wp.pts FROM wr JOIN wp ON wp.id=wr.wid WHERE rt='way' AND role<>'inner'")) { if (!wp.has(x.rid)) wp.set(x.rid, []); wp.get(x.rid).push(x.pts); }
for (const x of await q(`SELECT id, tags FROM r WHERE tags['type'] IN ('multipolygon','boundary','site') AND (${some})`)) { const l = wp.get(x.id); if (!l) continue; const a = l.flat(), lo = a.reduce((m, p) => [Math.min(m[0], p[0]), Math.min(m[1], p[1]), Math.max(m[2], p[0]), Math.max(m[3], p[1])], [99, 99, -99, -99]), m = { lng: (lo[0] + lo[2]) / 2, lat: (lo[1] + lo[3]) / 2 }; if (inZone(m)) out.push({ type: "relation", id: +x.id, ...m, tags: obj(x.tags), lines: l }); } console.timeLog("t", "relations", out.length);
const w = fs.createWriteStream(`${OUT}/osm.jsonl`); for (const e of out) w.write(JSON.stringify(e) + "\n"); w.end();
// public transport: the lines people ride and where they stop
await c.run("CREATE OR REPLACE TABLE rt AS SELECT id, tags, refs, ref_types, ref_roles FROM r WHERE tags['type']='route' AND tags['route'] IN ('bus','tram','subway','light_rail','trolleybus')");
await c.run("CREATE OR REPLACE TABLE rm AS SELECT id, unnest(refs) ref, unnest(ref_types)::VARCHAR rt, unnest(ref_roles) role, generate_subscripts(refs,1) i FROM rt");
await c.run("CREATE OR REPLACE TABLE rl AS SELECT u.id, list([round(n.lon,5), round(n.lat,5)] ORDER BY u.i) pts FROM (SELECT id, unnest(refs) ref, generate_subscripts(refs,1) i FROM w WHERE id IN (SELECT ref FROM rm WHERE rt='way' AND coalesce(role,'') NOT LIKE 'platform%')) u JOIN n ON n.id=u.ref GROUP BY u.id");
const routes = new Map((await q("SELECT id, tags FROM rt")).map((x) => [x.id, { id: +x.id, tags: obj(x.tags), ways: [], stops: [] }]));
for (const x of await q("SELECT rm.id, rm.ref, rl.pts FROM rm JOIN rl ON rl.id=rm.ref WHERE rm.rt='way' ORDER BY rm.id, rm.i")) routes.get(x.id).ways.push([+x.ref, x.pts]);
for (const x of await q("SELECT rm.id, n.lat, n.lon, n.tags, n.id nid, role FROM rm JOIN n ON n.id=rm.ref WHERE rm.rt='node'")) routes.get(x.id).stops.push({ id: +x.nid, lat: +x.lat, lng: +x.lon, name: obj(x.tags || [])?.name, role: x.role });
fs.writeFileSync(`${OUT}/transit.json`, JSON.stringify([...routes.values()].filter((r) => r.ways.length || r.stops.length))); console.timeLog("t", "routes", routes.size);
