import { DuckDBInstance } from "@duckdb/node-api"; import fs from "node:fs";
import { LAND, inZone } from "file:///C:/julie-toussaint-portfolio/apps/los-antwerpos/site/js/zone.js";
const OUT = "C:/julie-toussaint-portfolio/apps/los-antwerpos/data/open";
const c = await (await DuckDBInstance.create("osm.duckdb")).connect(); await c.run("INSTALL spatial; LOAD spatial; SET memory_limit='6GB'"); const q = async (s) => (await (await c.run(s)).getRowObjectsJson());
console.time("all");
const w = LAND.map(([, x, y, r]) => `(lon between ${x - (r + 7) / 70} and ${x + (r + 7) / 70} and lat between ${y - (r + 7) / 111.2} and ${y + (r + 7) / 111.2})`).join(" or ");
await c.run(`CREATE OR REPLACE TABLE n AS SELECT id, lat, lon, tags FROM ST_ReadOSM('be.osm.pbf') WHERE kind='node' AND (${w})`); console.timeLog("all", "nodes");
await c.run(`CREATE OR REPLACE TABLE w AS SELECT id, tags, refs FROM ST_ReadOSM('be.osm.pbf') WHERE kind='way'`); console.timeLog("all", "ways");
await c.run(`CREATE OR REPLACE TABLE r AS SELECT id, tags, refs, ref_types, ref_roles FROM ST_ReadOSM('be.osm.pbf') WHERE kind='relation'`); console.timeLog("all", "rels");
