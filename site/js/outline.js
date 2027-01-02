// Turns squares into an area with straight, slanting borders. Two areas that touch share every corner, so nothing gapes or overlaps.
const TURN = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** Leaves out every corner that lies closer than `far` squares to the straight line between two others. */
function thin(l, far) { const keep = new Uint8Array(l.length); keep[0] = keep[l.length - 1] = 1; const todo = [[0, l.length - 1]]; while (todo.length) { const [a, b] = todo.pop(), [x, y] = l[a], dx = l[b][0] - x, dy = l[b][1] - y, n = Math.hypot(dx, dy); let top = far, at = -1; for (let i = a + 1; i < b; i++) { const d = n ? Math.abs((l[i][0] - x) * dy - (l[i][1] - y) * dx) / n : Math.hypot(l[i][0] - x, l[i][1] - y); if (d > top) { top = d; at = i; } } if (at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); } } return l.filter((_, i) => keep[i]); }
const before = (a, b) => a[0] - b[0] || a[1] - b[1];
/** own(i, j) = the area of a square (or undefined); cells = its squares. Gives closed rings: counter-clockwise outside, clockwise around a hole. */
export function outlines(own, n, cells, far = 1.2) {
  const go = new Map(), key = (x, y) => `${x},${y}`, add = (x, y, d) => { const k = key(x, y); (go.get(k) || go.set(k, []).get(k)).push(d); };
  for (const [i, j] of cells) { if (own(i, j - 1) !== n) add(i, j, 0); if (own(i + 1, j) !== n) add(i + 1, j, 1); if (own(i, j + 1) !== n) add(i + 1, j + 1, 2); if (own(i - 1, j) !== n) add(i, j + 1, 3); }
  /** A corner where three areas meet stays where it is: there the shared lines begin and end. */
  const fixed = ([x, y]) => { const a = own(x - 1, y - 1), b = own(x, y - 1), c = own(x, y), d = own(x - 1, y); return new Set([a, b, c, d]).size > 2 || (a === c && b === d && a !== b); };
  /** One shared line, always thinned out in the same direction, whichever side asks. */
  const line = (l) => { const shut = !before(l[0], l.at(-1)), back = shut ? before(l[1], l.at(-2)) > 0 : before(l[0], l.at(-1)) > 0, p = back ? [...l].reverse() : l; let out; if (shut) { let top = -1, at = 0; p.forEach((q, i) => { const d = (q[0] - p[0][0]) ** 2 + (q[1] - p[0][1]) ** 2; if (d > top || (d === top && before(q, p[at]) < 0)) { top = d; at = i; } }); out = [...thin(p.slice(0, at + 1), far), ...thin(p.slice(at), far).slice(1)]; } else out = thin(p, far); return back ? out.reverse() : out; };
  const rings = [];
  for (const [k0, l0] of go) while (l0.length) {
    let [x, y] = k0.split(",").map(Number), d = l0.pop(); const r = [[x, y]];
    for (;;) { x += TURN[d][0]; y += TURN[d][1]; r.push([x, y]); const o = go.get(key(x, y)); if (!o?.length || (x === r[0][0] && y === r[0][1] && !o.includes((d + 1) % 4))) break; const t = [(d + 1) % 4, d, (d + 3) % 4].find((q) => o.includes(q)); if (t === undefined) break; o.splice(o.indexOf(t), 1); d = t; }
    r.pop(); let s = r.findIndex(fixed); if (s < 0) s = r.reduce((m, p, i) => (before(p, r[m]) < 0 ? i : m), 0); const q = [...r.slice(s), ...r.slice(0, s)]; q.push(q[0]);
    const out = [q[0]]; let a = 0; for (let i = 1; i < q.length; i++) if (i === q.length - 1 || fixed(q[i])) { out.push(...line(q.slice(a, i + 1)).slice(1)); a = i; }
    if (out.length > 3) rings.push(out);
  }
  return rings;
}
