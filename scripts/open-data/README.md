# Open data

Run in this order, in a folder with `@duckdb/node-api` and `vt-pbf`, with the Belgium extract of Geofabrik as `be.osm.pbf`. Step 6 also needs `src/seed.json`, which `scripts/fill-city.mjs` fills after step 5. Paths at the top of each file are for the computer they were written on.

Step 6 is the only one to repeat after the list of places or the models change: `cd` to the folder with `b.duckdb`, then `node <app>/scripts/open-data/6-tiles.mjs` (about 15 seconds). `OUT=folder` writes somewhere else than `site/`, with notes beside it (`churches.json`, `signs.json`, `no-room.json`); `SEED=file` takes another list. `node check.mjs [folder] [list]` measures the result, `LIST=1` names the places.

`landmarks.json`: known heights of churches, each with its source. Houses of worship without a known height get a low part estimated from the floor area; where the measured height is that of the tower, the tower is put back at the west end, because no source says where it stands.
