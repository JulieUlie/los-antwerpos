// The list of all places as a fixed file, which costs nothing to serve: node scripts/build-places.mjs (after every change of src/seed.json). What the admin changed since comes from /api/changes.
import fs from "node:fs"; import { open } from "../src/public.js"; const S = JSON.parse(fs.readFileSync("src/seed.json"));
fs.writeFileSync("site/places.json", JSON.stringify({ lastCheck: S.reduce((a, x) => Math.max(a, x.checkedAt || 0), 0) || null, places: S.map((x, i) => [x, open(i + 1, x, x.tags, x.links)]).filter(([x]) => x.status !== "removed").map(([, p]) => p) }));
