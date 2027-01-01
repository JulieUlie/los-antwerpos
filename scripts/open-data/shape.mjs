// Small geometry for step 6: everything in metres, rings as lists of [lng, lat].
export const KY = 111320, KX = KY * Math.cos((51 * Math.PI) / 180);
export const inside = (r, x, y) => { let hit = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit; return hit; };
export const area = (r) => { let a = 0; const [x, y] = r[0]; for (let i = 1; i < r.length; i++) a += (r[i - 1][0] - x) * (r[i][1] - y) - (r[i][0] - x) * (r[i - 1][1] - y); return Math.abs(a / 2) * KX * KY; };
/** Room around a point: metres to the nearest wall, below zero outside. The first ring is the outline, the others are courtyards. */
export function room(rings, x, y) {
  let d = Infinity, hit = false;
  for (const r of rings) { if (inside(r, x, y)) hit = !hit; for (let i = 1; i < r.length; i++) { const ax = (r[i - 1][0] - x) * KX, ay = (r[i - 1][1] - y) * KY, bx = (r[i][0] - r[i - 1][0]) * KX, by = (r[i][1] - r[i - 1][1]) * KY, t = Math.max(0, Math.min(1, -(ax * bx + ay * by) / (bx * bx + by * by || 1))); d = Math.min(d, Math.hypot(ax + bx * t, ay + by * t)); } }
  return hit ? d : -d;
}
/** The largest circle that fits: [lng, lat, radius]. A coarse grid first, then finer around the best point. */
export function widest(rings) {
  const xs = rings[0].map((p) => p[0]), ys = rings[0].map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys); let best = [(a + b) / 2, (c + e) / 2, -Infinity], sx = (b - a) / 22, sy = (e - c) / 22;
  const test = (x, y) => { const r = room(rings, x, y); if (r > best[2]) best = [x, y, r]; };
  for (let i = 0.5; i < 22; i++) for (let j = 0.5; j < 22; j++) test(a + i * sx, c + j * sy);
  for (let k = 0; k < 5; k++) { const [x, y] = best; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) test(x + (i * sx) / 2, y + (j * sy) / 2); sx /= 2.5; sy /= 2.5; }
  return best;
}
/** Where a church tower most often stands: on the long axis, at the west end, `half` metres clear of the walls. [lng, lat, angle, room] */
export function west(rings, half) {
  const [ox, oy] = rings[0][0], m = rings[0].map(([x, y]) => [(x - ox) * KX, (y - oy) * KY]); let best = null;
  for (let a = 0; a < Math.PI; a += Math.PI / 60) { const c = Math.cos(a), s = Math.sin(a), u = m.map(([x, y]) => x * c + y * s), v = m.map(([x, y]) => y * c - x * s), l = Math.max(...u) - Math.min(...u), w = Math.max(...v) - Math.min(...v); if (l >= w && (!best || l * w < best.k)) best = { k: l * w, c, s, a, from: Math.min(...u), to: Math.max(...u), mid: (Math.max(...v) + Math.min(...v)) / 2, l }; }
  const dir = best.c >= 0 ? 1 : -1, start = dir > 0 ? best.from : best.to; let out = null;
  for (let t = 0; t < best.l * 0.45; t += 0.5) for (const o of [0, -2, 2, -4, 4]) { const u = start + dir * t, v = best.mid + o, x = ox + (u * best.c - v * best.s) / KX, y = oy + (u * best.s + v * best.c) / KY, r = room(rings, x, y); if (r >= half) return [x, y, best.a, r]; if (!out || r > out[3]) out = [x, y, best.a, r]; }
  if (out[3] < half * 0.6) { const [x, y, r] = widest(rings); return [x, y, best.a, r]; } // an odd shape: then simply where there is most room
  return out;
}
