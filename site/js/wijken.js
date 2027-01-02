// The official neighbourhoods (site/wijken.json, made by scripts/open-data/9-wijken.mjs): a floor for each in a colour its neighbours do not have,
// the official share of countries of origin, and the mix that decides who walks there. The colour itself says nothing about who lives there.
import { GROUPS, NATIONS, flag } from "./nations.js";
const KX = 70, KY = 111.2, CELL = 0.0125, DX = CELL / KX, DY = CELL / KY;
export const HUES = ["#4f9a94", "#c98a5c", "#8c78b4", "#b8606a", "#6f8fc4", "#b8a25a"];
/** Mechelen publishes no figures per neighbourhood: one mix for the whole town, from its own report of 2017 (figures of 1 January 2015: 29.7% with roots elsewhere, 44% of them Moroccan, 8% Turkish; the rest is an estimate). */
const MECHELEN = { at: [4.478, 51.028], km: 4.5, m: { BE: 70, MA: 13, TR: 2.4, NL: 1.5, AF: 1.5, PL: 1.2, RO: 1, SU: 1 } };
let wijken = [], origin = [0, 0];
/** An outline: the first corner, then a step to each next one. */
export function unroll(r) { let x = 0, y = 0; const out = []; for (let i = 0; i < r.length; i += 2) out.push([(x += r[i]), (y += r[i + 1])]); out.push(out[0]); return out; }
export function read(d) { origin = d.origin; wijken = d.w.map((w) => { const rings = w.r.map(unroll), all = rings.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); return { ...w, rings, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; }); return wijken; }
const inside = (rings, x, y) => { let hit = false; for (const r of rings) for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]]; if (a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) hit = !hit; } return hit; };
export function wijkAt([lng, lat]) { const x = lng / DX - origin[0], y = lat / DY - origin[1]; return wijken.find((w) => x > w.box[0] && x < w.box[2] && y > w.box[1] && y < w.box[3] && inside(w.rings, x, y)); }
/** Countries and their weight on this spot; groups of countries (Brussels) are spread over their members. Small groups count a little heavier, otherwise nobody would ever meet them. */
export function mixAt(at) {
  const w = wijkAt(at), m = w?.m || (Math.hypot((at[0] - MECHELEN.at[0]) * KX, (at[1] - MECHELEN.at[1]) * KY) < MECHELEN.km ? MECHELEN.m : null); if (!m) return null; if (w?.mix) return w.mix;
  const mix = {}; let rest = 100; for (const [c, v] of Object.entries(m)) { rest -= v; const of = GROUPS[c]?.of || { [c]: 1 }, sum = Object.values(of).reduce((a, b) => a + b, 0); for (const k in of) mix[k] = (mix[k] || 0) + (v * of[k]) / sum; }
  if (w?.c === "brussels") mix.BE = rest; for (const c in mix) mix[c] = mix[c] ** 0.8; if (w) w.mix = mix; return mix;
}
/** The floors, their edges and their names, for the map. */
export function ground() {
  const at = ([x, y]) => [+((x + origin[0]) * DX).toFixed(6), +((y + origin[1]) * DY).toFixed(6)], features = [], turns = (r) => { let s = 0; for (let i = 1; i < r.length; i++) s += r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; return s; };
  for (const w of wijken) {
    const properties = { h: w.h, "name:nl": w.n, "name:fr": w.f || w.n, name: w.n }, solid = w.rings.filter((r) => turns(r) > 0), holes = w.rings.filter((r) => turns(r) < 0), big = [...solid].sort((a, b) => turns(b) - turns(a))[0];
    features.push({ type: "Feature", properties, geometry: { type: "MultiPolygon", coordinates: solid.map((r) => [r.map(at), ...holes.filter((h) => inside([r], (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2)).map((h) => h.map(at))]) } });
    // the name goes on the widest row of squares near the middle
    let best = [0, 0, 0]; const [x0, y0, x1, y1] = w.box; for (let y = y0 + 0.5; y < y1; y++) { const hit = []; for (let i = 1; i < big.length; i++) { const [a, b] = [big[i - 1], big[i]]; if (a[1] > y !== b[1] > y) hit.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } hit.sort((a, b) => a - b); for (let i = 0; i + 1 < hit.length; i += 2) { const l = (hit[i + 1] - hit[i]) * (1 - Math.abs((y - y0) / (y1 - y0) - 0.5)); if (l > best[0]) best = [l, (hit[i] + hit[i + 1]) / 2, y]; } }
    features.push({ type: "Feature", properties, geometry: { type: "Point", coordinates: at([best[1], best[2]]) } });
  }
  return { type: "FeatureCollection", features };
}
