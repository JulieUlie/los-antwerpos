// Who gives way to whom (Julie, 2 Jan 2027): nothing goes through anything else, everybody waits for each other, only trams and buses go first.
// A box is { m, rank, at: [x, y], x, y (direction), hl, hw (half its length and width), v, id }. Metres; y runs south, so right of (x, y) is (-y, x).
/** Where a box lies as seen from a place and a direction: [forward, to the right, half its length that way, half its width that way]. */
export const seenFrom = (at, x, y, b) => { const dx = b.at[0] - at[0], dy = b.at[1] - at[1], c = Math.abs(b.x * x + b.y * y), s = Math.abs(b.x * y - b.y * x); return [dx * x + dy * y, dy * x - dx * y, b.hl * c + b.hw * s, b.hl * s + b.hw * c]; };
/** Whether two boxes touch; slack makes them that much smaller. */
export function touch(a, b, slack = 0) {
  const dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1]; if (Math.abs(dx) + Math.abs(dy) > (a.hl + b.hl + a.hw + b.hw) * 1.5) return false;
  for (const [x, y] of [[a.x, a.y], [-a.y, a.x], [b.x, b.y], [-b.y, b.x]]) { const h = (o) => Math.max(0, o.hl - slack) * Math.abs(o.x * x + o.y * y) + Math.max(0, o.hw - slack) * Math.abs(-o.y * x + o.x * y); if (Math.abs(dx * x + dy * y) >= h(a) + h(b)) return false; } return true;
}
/** A tram or bus claims the street it is about to ride over; the rest only the place where it is. */
const claim = (b, time) => { const far = b.v * time; return { ...b, at: [b.at[0] + (b.x * far) / 2, b.at[1] + (b.y * far) / 2], hl: b.hl + far / 2 }; };
/** How much free road lies before the nose of a, at most `reach`. Only what a has to wait for counts. */
export function gap(a, all, reach) {
  let best = reach;
  for (const b of all) {
    if (b.m === a.m) continue; const [f, r, l, w] = seenFrom(a.at, a.x, a.y, b); if (f > reach + a.hl + l + 30 || f < -l - 30) continue;
    const hit = (f, r, l, w) => f > 0 && Math.abs(r) < w + a.hw + 0.15 && f - l - a.hl < best, same = a.x * b.x + a.y * b.y > 0.5, open = f - l - a.hl;
    if (b.rank < a.rank && b.rank === 0 && b.v > 0.3 && !same) { const c = claim(b, 2.6), q = seenFrom(a.at, a.x, a.y, c); if (!touch(a, c, 0.1)) { if (hit(...q)) best = Math.max(0, q[0] - q[2] - a.hl); continue; } } // not in its way yet: stay out of it
    if (!hit(f, r, l, w)) continue;
    if (a.rank === 0 && b.rank > 0 && b.v > 0.5) continue; // it has priority, the other one sees to it
    if (!same && open > 0.4) { const [g, q, k, h] = seenFrom(b.at, b.x, b.y, a), crossing = g > 0 && Math.abs(q) < h + b.hw + 0.15 && g - k - b.hl < 4 + b.v * 1.5; if (crossing && (a.rank < b.rank || (a.rank === b.rank && a.id < b.id))) continue; } // both in each other's way: one of them goes
    best = Math.max(0, open);
  }
  return best;
}
/** How far to the right a has to go to let trams and buses pass (or, for a tram, an oncoming one on the same line). lean = what it does already. */
export function aside(a, all, lean) {
  let most = 0; for (const b of all) { if (b.m === a.m || b.rank !== 0) continue; const turn = a.x * b.x + a.y * b.y; if (Math.abs(turn) < 0.75) continue; const [f, r, l, w] = seenFrom(a.at, a.x, a.y, b); if (f > l + a.hl + (turn > 0 ? -2 : 14 + b.v * 2) || f < -l - a.hl - (turn > 0 ? 6 + b.v * 2 : 0)) continue; if (a.rank === 0 && turn > 0) continue; const lane = r + lean; if (lane > a.hw) continue; most = Math.max(most, lane + w + a.hw + 0.3); }
  return most;
}
/** For somebody on foot at `at`, about to go to `to`: wait for this traffic? Who is already on the road walks on. */
export function kerb(at, to, half, all) {
  const inside = (p, b, time) => { const dx = p[0] - b.at[0], dy = p[1] - b.at[1], f = dx * b.x + dy * b.y; return f > -b.hl - half && f < b.hl + half + b.v * time && Math.abs(dy * b.x - dx * b.y) < b.hw + half; };
  for (const b of all) { if (Math.abs(b.at[0] - at[0]) > 45 || Math.abs(b.at[1] - at[1]) > 45 || b.v < 0.4) continue; const time = b.rank ? 1.5 : 2.4; if (inside(to, b, time) && !inside(at, b, time)) return true; } return false;
}
/** Out of a box by the shortest way; null when not in it. */
export function out(p, half, b) { const dx = p[0] - b.at[0], dy = p[1] - b.at[1], f = dx * b.x + dy * b.y, r = dy * b.x - dx * b.y, l = b.hl + half - Math.abs(f), w = b.hw + half - Math.abs(r); if (l <= 0 || w <= 0) return null; return w < l || b.hl > 3 ? [-b.y * w * (r < 0 ? -1 : 1), b.x * w * (r < 0 ? -1 : 1)] : [b.x * l * (f < 0 ? -1 : 1), b.y * l * (f < 0 ? -1 : 1)]; }
/** Everybody on foot keeps their own place. l = [{ m, at, half, free (may be moved) }]; they pass each other on the right. */
export function apart(l) {
  const C = 5, cells = new Map(), key = (x, y) => x * 65536 + y; for (const a of l) { const k = key(Math.floor(a.at[0] / C), Math.floor(a.at[1] / C)); (cells.get(k) || cells.set(k, []).get(k)).push(a); }
  for (const a of l) { const x = Math.floor(a.at[0] / C), y = Math.floor(a.at[1] / C); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of cells.get(key(x + i, y + j)) || []) { if (b.id <= a.id || (!a.free && !b.free)) continue; let dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1], d = Math.hypot(dx, dy); const need = a.half + b.half; if (d >= need) continue; if (d < 0.05) { dx = 0.05; dy = 0.02; d = 0.054; } const p = ((need - d) / d) * 0.45, sx = (dx - dy * 0.8) * p, sy = (dy + dx * 0.8) * p, share = a.free && b.free ? 0.5 : 1; if (a.free) { a.at[0] -= sx * share; a.at[1] -= sy * share; } if (b.free) { b.at[0] += sx * share; b.at[1] += sy * share; } } }
}
