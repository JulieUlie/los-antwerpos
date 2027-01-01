// true heights: EUBUCCO 0.2 (Flanders and Brussels government data) for every building in the four cities
import { DuckDBInstance } from "@duckdb/node-api";
const c = await (await DuckDBInstance.create("b.duckdb")).connect(); await c.run("INSTALL spatial; LOAD spatial; SET memory_limit='8GB'"); console.time("t");
const L = [[4.42, 51.215, 12.5, "BE21"], [4.42, 51.215, 12.5, "BE23"], [4.479, 51.028, 6, "BE21"], [4.479, 51.028, 6, "BE24"], [4.365, 50.848, 9.5, "BE10"], [4.365, 50.848, 9.5, "BE24"], [3.728, 51.048, 8, "BE23"]];
const parts = L.map(([x, y, r, f]) => `SELECT id, height h, height_source hs, subtype_raw st, geometry g FROM 'eub/${f}.parquet' WHERE ST_DWithin(ST_Centroid(geometry)::GEOMETRY, ST_Transform(ST_Point(${x},${y}),'EPSG:4326','EPSG:3035', always_xy:=true)::GEOMETRY, ${(r + 2.5) * 1000}) AND ST_Area(geometry) > 14`);
await c.run(`CREATE OR REPLACE TABLE b AS SELECT id, any_value(h)::DOUBLE h, any_value(hs) hs, any_value(st) st, any_value(g) g FROM (${parts.join(" UNION ALL ")}) GROUP BY id`); console.timeLog("t");
await c.run(`CREATE OR REPLACE TABLE b4 AS SELECT id, h, hs, st, ST_Transform(ST_SimplifyPreserveTopology(g,0.35),'EPSG:3035','EPSG:4326', always_xy:=true) g FROM b`); console.timeLog("t");
const q = async (s) => console.log(JSON.stringify(await (await c.run(s)).getRowObjectsJson()));
await q("SELECT count(*) n, sum(ST_NPoints(g)) pts, median(h) med, max(h) mx FROM b4");
await q("SELECT round(h) h,hs,st, round(st_x(st_centroid(g)),4) x, round(st_y(st_centroid(g)),4) y FROM b4 order by b4.h desc limit 20");
