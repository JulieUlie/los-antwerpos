// The real tram and bus lines: one ordered path per direction, with its number, colour, destination and stops. Input: data/open/transit.json (OpenStreetMap).
// Output: site/lijnen.json, read by site/js/traffic.js. node scripts/open-data/10-lijnen.mjs
import fs from "node:fs"; const { inZone } = await import("../../site/js/zone.js");
const R = JSON.parse(fs.readFileSync("data/open/transit.json")), MODE = { tram: 1, light_rail: 1, bus: 2, trolleybus: 2 };
const m = (a, b) => Math.hypot((a[0] - b[0]) * 70000, (a[1] - b[1]) * 111200);
/** The pieces of a route in their order, turned so that each one starts where the last one ended; the longest run without a gap. */
function chain(ways) {
  const runs = []; let run = null;
  ways.forEach(([, p], i) => { if (p.length < 2) return; let q = p; if (!run) { const n = ways[i + 1]?.[1]; if (n && Math.min(m(p[0], n[0]), m(p[0], n.at(-1))) < Math.min(m(p.at(-1), n[0]), m(p.at(-1), n.at(-1)))) q = [...p].reverse(); run = [...q]; runs.push(run); return; }
    const e = run.at(-1); if (m(e, p[0]) > m(e, p.at(-1))) q = [...p].reverse(); if (m(e, q[0]) > 25) { // a roundabout is a closed ring: get on at the nearest corner
      const c = p.findIndex((x) => m(x, e) < 8); if (c > 0 && m(p[0], p.at(-1)) < 1) q = [...p.slice(c), ...p.slice(1, c + 1)]; else { run = [...q]; runs.push(run); return; } } run.push(...q.slice(1)); });
  const long = (r) => r.reduce((a, x, i) => a + (i ? m(r[i - 1], x) : 0), 0); return runs.map((r) => [long(r), r]).sort((a, b) => b[0] - a[0])[0] || [0, []];
}
const thin = (p) => p.filter((q, i) => { if (!i || i === p.length - 1) return true; const a = p[i - 1], b = p[i + 1], x = (b[0] - a[0]) * 70000, y = (b[1] - a[1]) * 111200, l = Math.hypot(x, y) || 1; return Math.abs(x * (q[1] - a[1]) * 111200 - y * (q[0] - a[0]) * 70000) / l > 1.2; });
const out = [], drop = [0, 0, 0], had = new Set(); let gaps = 0;
for (const r of R) { const mode = MODE[r.tags.route], ref = r.tags.ref; if (!mode || !ref || !r.ways.length) continue; const all = r.ways.reduce((a, w) => a + w[1].reduce((s, x, i) => s + (i ? m(w[1][i - 1], x) : 0), 0), 0), [long, run] = chain(r.ways); if (long < all * 0.7) gaps++;
  let best = [], cur = []; for (const p of run) { if (inZone({ lng: p[0], lat: p[1] })) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } } if (cur.length > best.length) best = cur; const path = thin(best); if (path.length < 3) { drop[mode]++; continue; }
  const on = r.stops.filter((s) => path.some((p, i) => i && near([s.lng, s.lat], path[i - 1], p) < 30)); if (on.length < 3) { drop[mode]++; continue; }
  const key = [mode, ref, path[0], path.at(-1)].join("|"); if (had.has(key)) continue; had.add(key); // the same line by another variant
  let a = [0, 0]; const flat = path.flatMap((p) => { const q = [Math.round(p[0] * 1e5), Math.round(p[1] * 1e5)], d = [q[0] - a[0], q[1] - a[1]]; a = q; return d; });
  out.push([mode, ref, r.tags.colour || "", r.tags.operator || r.tags.network || "", r.tags.to || "", flat, on.flatMap((s) => [Math.round(s.lng * 1e5), Math.round(s.lat * 1e5)])]); }
function near(p, a, b) { const x = (b[0] - a[0]) * 70000, y = (b[1] - a[1]) * 111200, u = (p[0] - a[0]) * 70000, v = (p[1] - a[1]) * 111200, f = Math.max(0, Math.min(1, (u * x + v * y) / (x * x + y * y || 1))); return Math.hypot(u - x * f, v - y * f); }
fs.writeFileSync("site/lijnen.json", JSON.stringify(out)); const c = (k) => out.filter((x) => x[0] === k);
console.log("routes", R.length, "with gaps", gaps, "dropped", drop, "tram", c(1).length, "bus", c(2).length, "kB", fs.statSync("site/lijnen.json").size >> 10, "\ntram:", [...new Set(c(1).map((x) => x[1]))].join(" "), "\nbus:", new Set(c(2).map((x) => x[1])).size, "numbers; example", JSON.stringify(c(1)[0]).slice(0, 180));
