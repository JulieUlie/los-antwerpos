// The ferries: where they sail, from OpenStreetMap (Overpass). Writes site/veren.json: [[name, [lng, lat, ...]], ...]. Pieces with the same name that touch become one line.
import fs from "node:fs";
const q = `[out:json][timeout:50];(way["route"="ferry"](50.75,4.2,51.35,4.55);way["route"="ferry"](50.95,3.55,51.15,3.85););out tags geom;`;
const d = await (await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: q }), headers: { "User-Agent": "los-antwerpos build script" } })).json();
const far = (a, b) => Math.hypot((a[0] - b[0]) * 70000, (a[1] - b[1]) * 111320), long = (l) => l.slice(1).reduce((s, p, i) => s + far(l[i], p), 0);
let l = d.elements.map((e) => ({ name: e.tags.name || "", access: e.tags.access, line: e.geometry.map((p) => [p.lon, p.lat]) })).filter((e) => e.access !== "private" && e.access !== "no");
for (let go = true; go; ) { go = false; outer: for (const a of l) for (const b of l) { if (a === b || a.name !== b.name) continue; for (const [x, y] of [[a.line, b.line], [a.line, [...b.line].reverse()], [[...a.line].reverse(), b.line]]) if (far(x.at(-1), y[0]) < 3) { a.line = [...x, ...y.slice(1)]; l = l.filter((c) => c !== b); go = true; break outer; } } }
l = l.filter((e) => long(e.line) > 60); for (const e of l) console.log(e.name || "-", Math.round(long(e.line)), "m", e.line[0].join(), "->", e.line.at(-1).join());
fs.writeFileSync("site/veren.json", JSON.stringify(l.map((e) => [e.name, e.line.flatMap((p) => p.map((v) => +v.toFixed(5)))])));
