// Turns the loose street lines of the map tiles into one net, so that whoever walks or drives always has somewhere to go on. Metres; y runs south.
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** lines: [{ line: [[x, y], ...], one: only in the drawn direction }]. Gives { roads, out, nearest, path }. */
export function net(lines) {
  const nodes = [], uses = [], cells = new Map(), C = 3, key = (x, y) => x * 65536 + y;
  const node = (p) => { const x = Math.floor(p[0] / C), y = Math.floor(p[1] / C); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of cells.get(key(x + i, y + j)) || []) if (far(nodes[n], p) < 1.6) return n; const n = nodes.push(p) - 1, k = key(x, y); uses.push(0); (cells.get(k) || cells.set(k, []).get(k)).push(n); return n; };
  const all = lines.map((l) => { const ids = []; for (const p of l.line) { const n = node(p); if (ids.at(-1) !== n) ids.push(n); } return { ids, one: l.one, half: l.half || 0 }; }).filter((l) => l.ids.length > 1);
  for (const l of all) { for (const n of new Set(l.ids)) uses[n]++; }
  // an end that stops against the middle of another street (or at the edge of a tile) is tied to it
  const S = 30, grid = new Map(), put = (g, a, b, v) => { for (let x = Math.floor(Math.min(a[0], b[0]) / S); x <= Math.floor(Math.max(a[0], b[0]) / S); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / S); y <= Math.floor(Math.max(a[1], b[1]) / S); y++) { const k = key(x, y); (g.get(k) || g.set(k, []).get(k)).push(v); } };
  all.forEach((l, i) => { for (let j = 1; j < l.ids.length; j++) put(grid, nodes[l.ids[j - 1]], nodes[l.ids[j]], [i, j]); });
  const foot = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], f = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return [Math.hypot(a[0] + x * f - p[0], a[1] + y * f - p[1]), f]; };
  const cuts = new Map(); all.forEach((l, i) => { for (const n of [l.ids[0], l.ids.at(-1)]) { if (uses[n] > 1) continue; const p = nodes[n]; let best = 3.2, hit = null; for (let x = -1; x < 2; x += 2) for (let y = -1; y < 2; y += 2) for (const [o, j] of grid.get(key(Math.floor((p[0] + x * 3) / S), Math.floor((p[1] + y * 3) / S))) || []) { if (o === i) continue; const [d, f] = foot(p, nodes[all[o].ids[j - 1]], nodes[all[o].ids[j]]); if (d < best) { best = d; hit = [o, j, f]; } } if (hit) { uses[n] = 2; const [o, j, f] = hit; (cuts.get(o) || cuts.set(o, []).get(o)).push([j, f, n]); } } });
  for (const [o, l] of cuts) for (const [j, , n] of l.sort((a, b) => b[0] - a[0] || b[1] - a[1])) if (!all[o].ids.includes(n)) all[o].ids.splice(j, 0, n);
  const roads = [], seen = new Set(), out = new Map(), tie = (n, v) => (out.get(n) || out.set(n, []).get(n)).push(v);
  for (const l of all) { let from = 0; for (let i = 1; i < l.ids.length; i++) { if (i < l.ids.length - 1 && uses[l.ids[i]] < 2) continue; const ids = l.ids.slice(from, i + 1), line = ids.map((n) => nodes[n]), at = [0]; from = i; for (let j = 1; j < line.length; j++) at.push(at[j - 1] + far(line[j - 1], line[j])); const a = ids[0], b = ids.at(-1), id = `${Math.min(a, b)},${Math.max(a, b)},${Math.round(at.at(-1) / 4)}`; if (at.at(-1) < 0.5 || seen.has(id)) continue; seen.add(id); const r = { half: l.half, line, at, long: at.at(-1), a, b, one: l.one }; roads.push(r); tie(a, [r, 1]); tie(b, [r, -1]); } }
  // small loose bits are left out: whoever starts there would only walk up and down
  const part = new Map(); for (const r of roads) { if (part.has(r.a)) continue; const own = { long: 0 }, todo = [r.a]; part.set(r.a, own); while (todo.length) for (const [q, d] of out.get(todo.pop())) { own.long += q.long / 2; const n = d > 0 ? q.b : q.a; if (!part.has(n)) { part.set(n, own); todo.push(n); } } }
  const good = roads.filter((r) => part.get(r.a).long > 250), where = new Map(); good.forEach((r) => { for (let j = 1; j < r.line.length; j++) put(where, r.line[j - 1], r.line[j], [r, j]); });
  const end = (r, d) => (d > 0 ? r.b : r.a);
  return {
    roads: good, long: good.reduce((a, r) => a + r.long, 0),
    /** Where you can go at the end of a street: [street, direction]; not straight back. */
    next: (r, d, drives) => out.get(end(r, d)).filter(([q, e]) => q !== r && !(drives && q.one && e < 0)),
    nearest(p, max = 40) { let best = max, hit = null; const w = Math.ceil(max / S), x = Math.floor(p[0] / S), y = Math.floor(p[1] / S); for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) for (const [r, n] of where.get(key(x + i, y + j)) || []) { const [d, f] = foot(p, r.line[n - 1], r.line[n]); if (d < best) { best = d; hit = { r, pos: r.at[n - 1] + f * (r.at[n] - r.at[n - 1]) }; } } return hit; },
    /** The shortest way from a street (leaving in direction d, or either way with d = 0) to another one: the streets in between, or null. */
    path(from, pos, d, to, drives) {
      if (from === to) return []; const cost = new Map(), via = new Map(), heap = []; const push = (c, n) => { let i = heap.push([c, n]) - 1; while (i) { const u = (i - 1) >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u; } };
      const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
      for (const e of d ? [d] : [1, -1]) { if (drives && from.one && e < 0) continue; const n = end(from, e), c = e > 0 ? from.long - pos : pos; if (!(cost.get(n) <= c)) { cost.set(n, c); via.set(n, [from, e, null]); push(c, n); } }
      while (heap.length) { const [c, n] = pop(); if (c > cost.get(n)) continue; for (const [r, e] of out.get(n) || []) { if (drives && r.one && e < 0) continue; if (r === to) { const way = [[r, e]]; for (let v = n; v != null; ) { const [q, f, u] = via.get(v); way.unshift([q, f]); v = u; } return way; } const m = end(r, e), t = c + r.long; if (t > 4000 || cost.get(m) <= t) continue; cost.set(m, t); via.set(m, [r, e, n]); push(t, m); } }
      return null;
    },
  };
}
/** The point at a distance along a line, and the direction there. */
export function along({ line, at }, pos) { let lo = 1, hi = at.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (at[m] < pos) lo = m + 1; else hi = m; } const a = line[lo - 1], b = line[lo], l = at[lo] - at[lo - 1] || 1, f = (pos - at[lo - 1]) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
