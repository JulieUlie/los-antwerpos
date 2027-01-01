// one list of building pieces: real parts where OpenStreetMap has drawn them (towers, spires), else the whole building with its measured height
import { DuckDBInstance } from "@duckdb/node-api";
const c = await (await DuckDBInstance.create("b.duckdb")).connect(); await c.run("INSTALL spatial; LOAD spatial; SET memory_limit='9GB'"); console.time("t");
const q = async (s) => console.log(JSON.stringify(await (await c.run(s)).getRowObjectsJson()).slice(0, 1800));
await c.run("CREATE OR REPLACE TABLE ov AS SELECT id, height::DOUBLE h, num_floors nf, has_parts hp, geometry::GEOMETRY g FROM 'building.parquet' WHERE has_parts OR height >= 35");
await c.run(`CREATE OR REPLACE TABLE pa AS SELECT p.building_id grp, coalesce(p.height, p.num_floors*3.3)::DOUBLE h, coalesce(p.min_height, p.min_floor*3.3, 0)::DOUBLE low, p.geometry::GEOMETRY g FROM 'building_part.parquet' p WHERE p.building_id IN (SELECT id FROM ov WHERE hp)`);
await q("SELECT count(*) n, count(h) h, count(distinct grp) b FROM pa");
await c.run("CREATE OR REPLACE TABLE e AS SELECT id, h, g::GEOMETRY g, st_centroid(g)::GEOMETRY m FROM b4");
// measured buildings that lie in a building with parts
await c.run("CREATE OR REPLACE TABLE ep AS SELECT e.id, o.id grp, e.h FROM e JOIN ov o ON ST_Within(e.m, o.g) WHERE o.hp"); console.timeLog("t");
await c.run("CREATE OR REPLACE TABLE gh AS SELECT grp, max(h) h FROM ep GROUP BY grp");
// taller in OpenStreetMap than measured (roof halfway, or the building is newer): use the real top
await c.run("CREATE OR REPLACE TABLE up AS SELECT e.id, max(o.h) h FROM e JOIN ov o ON ST_Within(e.m, o.g) WHERE NOT coalesce(o.hp,false) AND o.h > e.h + 8 AND ST_Area(e.g) > 0.45*ST_Area(o.g) GROUP BY e.id");
await q("SELECT count(*) up FROM up");
await c.run(`CREATE OR REPLACE TABLE pc AS
 SELECT e.id grp, coalesce(up.h, e.h) h, 0::DOUBLE low, e.g g, false part FROM e LEFT JOIN up USING (id) WHERE e.id NOT IN (SELECT id FROM ep)
 UNION ALL SELECT pa.grp, coalesce(pa.h, gh.h, 9), pa.low, pa.g, true FROM pa LEFT JOIN gh USING (grp)
 UNION ALL SELECT o.id, least(coalesce(gh.h, 9), coalesce(mn.h, 99)), 0, o.g, true FROM ov o LEFT JOIN gh ON gh.grp=o.id LEFT JOIN (SELECT grp, min(CASE WHEN low=0 THEN h END) h FROM pa GROUP BY grp) mn ON mn.grp=o.id WHERE o.hp`);
await c.run("CREATE OR REPLACE TABLE pcs AS SELECT row_number() over () pid, * REPLACE (greatest(h, low+1) AS h), st_x(st_centroid(g)) x, st_y(st_centroid(g)) y, ST_Area(g)*7.8e9 a FROM pc WHERE g IS NOT NULL"); console.timeLog("t");
await q("SELECT count(*) n, count(*) filter (part) parts, max(h) FROM pcs"); await q("SELECT grp, round(max(h)) h, count(*) n, round(any_value(x),4) x, round(any_value(y),4) y FROM pcs GROUP BY grp ORDER BY 2 DESC LIMIT 22");
