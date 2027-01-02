// The ferries and the Waterbus sail their real route (site/veren.json, from OpenStreetMap). No live times exist for them, so they go back and forth at a calm pace; the clock alone decides where they are, the same for everybody.
import { along } from "./streets.js";
const KY = 111320, PAUSE = 45;
/** From the file: { name, line in metres from its own middle, long, stops short of both landings, speed, boats }. */
export function routes(list) {
  return list.map(([name, flat]) => { const at0 = [flat[0], flat[1]], kx = KY * Math.cos((at0[1] * Math.PI) / 180), line = [], at = [0]; for (let i = 0; i < flat.length; i += 2) { line.push([(flat[i] - at0[0]) * kx, (at0[1] - flat[i + 1]) * KY]); const n = line.length; if (n > 1) at.push(at[n - 2] + Math.hypot(line[n - 1][0] - line[n - 2][0], line[n - 1][1] - line[n - 2][1])); } const long = at.at(-1), bus = long > 2000; return { name, at0, kx, line, at, long, bus, short: Math.min(18, long / 5), v: bus ? 8 : 3, boats: Math.max(1, Math.round(long / 6000)) }; }).filter((r) => r.long > 100);
}
/** Where every boat of a route is at this second: [{ lng, lat, turn, still }]. */
export function sail(r, now) {
  const trip = r.long - r.short * 2, T = trip / r.v, round = 2 * (T + PAUSE), out = [];
  for (let i = 0; i < r.boats; i++) { let t = (((now + (i * round) / r.boats) % round) + round) % round; const back = t > T + PAUSE; if (back) t -= T + PAUSE; const f = Math.min(1, t / T), soft = Math.min(20 / T, 0.2), k = f < soft ? (f * f) / (2 * soft) : f > 1 - soft ? 1 - soft - ((1 - f) * (1 - f)) / (2 * soft) : f - soft / 2, d = (k / (1 - soft)) * trip, p = along(r, r.short + (back ? trip - d : d)), s = back ? -1 : 1, e = along(r, Math.max(0, r.short + (back ? trip - d : d) - 30)), g = along(r, Math.min(r.long, r.short + (back ? trip - d : d) + 30)), wide = Math.hypot(g[0] - e[0], g[1] - e[1]) || 1, x = ((g[0] - e[0]) / wide) * s, y = ((g[1] - e[1]) / wide) * s, side = r.bus ? 9 * Math.min(1, Math.min(d, trip - d) / 200) : 0, about = Math.PI * Math.max(0, Math.min(1, (t - T - 20) / (PAUSE - 20))); // they turn round at the landing
    out.push({ lng: r.at0[0] + (p[0] - y * side) / r.kx, lat: r.at0[1] - (p[1] + x * side) / KY, turn: Math.atan2(-y, x) + about, still: f >= 1 }); }
  return out;
}
