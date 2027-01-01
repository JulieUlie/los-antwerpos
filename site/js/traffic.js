// A little traffic (Julie, 1 Jan 2027): cars, cyclists and walkers along the real streets in view, as many as the counts say for this hour.
// Cyclists and walkers: hourly.js (open counts, usual for this weekday and hour). Cars: /api/traffic (road sensors, live). Nobody real is followed: each one is made up.
import { MODELS } from "./models.js"; import { HOURLY } from "./hourly.js"; import { VERT, FRAG } from "./things.js"; import { choose, person } from "./people.js";
const ROADS = { car: ["primary", "secondary", "tertiary", "trunk", "minor", "motorway"], bike: ["secondary", "tertiary", "minor", "path"], walk: ["minor", "path", "tertiary"] };
const SPEED = { car: [7, 11], bike: [3.6, 5.5], walk: [1, 1.5] }, MOST = { car: 70, bike: 46, walk: 84 }, SIDE = { car: 1.8, bike: 3, walk: 4.3 }; // metres a second; how many at the busiest hour; metres right of the middle
const COLOUR = [[0.85, 0.28, 0.17], [0.95, 0.69, 0.2], [0.23, 0.56, 0.63], [0.96, 0.92, 0.82], [0.37, 0.62, 0.38], [0.6, 0.48, 0.75], [0.55, 0.6, 0.66]], FPS = 30;
export const nowIn = (d = new Date()) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value])); return [p.weekday === "Sun" ? 2 : p.weekday === "Sat" ? 1 : 0, Number(p.hour)]; };
/** Share of the busiest hour, 0 to 1. */
export const busy = (kind, d) => { const [day, h] = nowIn(d); return HOURLY[kind]?.[day]?.[h] ?? 0.5; };
const rnd = (a, b) => a + Math.random() * (b - a), any = (l) => l[(Math.random() * l.length) | 0];
export function traffic(map, { from, calm, weak, shade, spots }) {
  let gl, prog, loc, copies, vao, mesh, cars = 0.4, lines = {}, movers = [], around = [], timer = 0, before = 0, k = 1, origin = [0, 0]; const data = new Float32Array(200 * 10), model = (n) => MODELS.find((m) => m[0] === n), KIND = { car: ["car", "van"], bike: ["cyclist"], walk: ["walker"] };
  const world = ([lng, lat]) => { const s = Math.sin((lat * Math.PI) / 180); return [(lng + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; };
  const on = () => gl && !document.hidden && !calm() && !weak() && map.getZoom() >= from && map.getPitch() > 3;
  const REACH = () => Math.max(220, 430 * 2 ** (16 - map.getZoom()));
  /** The streets in view, in metres from the middle of the map. */
  function roads() {
    if (!map.getSource("osm")) return; const c = map.getCenter(), old = origin, size = k; origin = world([c.lng, c.lat]); k = 40075016.7 * Math.cos((c.lat * Math.PI) / 180); const b = map.getBounds(), w = world([b.getWest(), b.getNorth()]), e = world([b.getEast(), b.getSouth()]), seen = new Set(); lines = { car: [], bike: [], walk: [] }; around = spots(b);
    for (const f of map.querySourceFeatures("osm", { sourceLayer: "transportation" })) {
      if (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon" || f.properties.brunnel === "tunnel" || /steps|corridor|platform/.test(f.properties.subclass || "")) continue;
      for (const g of f.geometry.type === "MultiLineString" ? f.geometry.coordinates : [f.geometry.coordinates]) {
        const p = g.map(world); if (!p.some(([x, y]) => x > w[0] && x < e[0] && y > w[1] && y < e[1])) continue; const line = p.map(([x, y]) => [(x - origin[0]) * k, (y - origin[1]) * k]), at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        if (!line.some(([x, y]) => Math.hypot(x, y) < REACH())) continue; const key = line[0].map(Math.round) + "|" + line.at(-1).map(Math.round); if (at.at(-1) < 12 || seen.has(key)) continue; seen.add(key); const r = { line, at, long: at.at(-1), one: f.properties.oneway === 1, id: p[0].concat(p.at(-1)).map((v) => Math.round(v * 4e7)).join() };
        for (const t in ROADS) if (ROADS[t].includes(f.properties.class) && !(t === "car" && f.properties.subclass === "pedestrian")) lines[t].push(r);
      }
    }
    for (const t in lines) { lines[t].ends = new Map(); for (const r of lines[t]) for (const [p, d] of [[r.line[0], 1], [r.line.at(-1), -1]]) { const key = near(p); (lines[t].ends.get(key) || lines[t].ends.set(key, []).get(key)).push([r, d]); } }
    // whoever is still in the picture walks on; only the gaps are filled
    const keep = { car: [], bike: [], walk: [] }, dx = (old[0] - origin[0]) * k, dy = (old[1] - origin[1]) * k; for (const t in lines) { const ids = new Map(lines[t].map((r) => [r.id, r])); for (const m of movers) { const r = m.t === t && ids.get(m.r.id); if (r && m.at) { m.pos *= r.long / m.r.long; m.r = r; m.at = [m.at[0] * (k / size) + dx, m.at[1] * (k / size) + dy]; keep[t].push(m); } } }
    movers = []; for (const t in MOST) { const long = lines[t].reduce((a, r) => a + r.long, 0), n = Math.min(Math.round(MOST[t] * (t === "car" ? cars : busy(t))), Math.ceil(long / (t === "walk" ? 14 : 30))); keep[t].length = Math.min(n, keep[t].length); movers.push(...keep[t]); for (let i = keep[t].length; i < n; i++) movers.push(start({ t, name: any(t === "car" ? ["car", "car", "car", "van"] : KIND[t]), c: any(COLOUR), v: rnd(...SPEED[t]), off: SIDE[t] + rnd(-0.4, 0.4), side: t === "walk" && Math.random() < 0.5 ? -1 : 1 })); }
  }
  const near = (p) => `${Math.round(p[0] / 2)},${Math.round(p[1] / 2)}`;
  const place = ([x, y]) => { const u = origin[0] + x / k, v = origin[1] + y / k; return [u * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI]; };
  function start(m) { const l = lines[m.t]; let left = Math.random() * l.reduce((a, r) => a + r.long, 0); m.r = l.find((r) => (left -= r.long) <= 0) || l[0]; m.d = m.t === "car" && m.r.one ? 1 : Math.random() < 0.5 ? 1 : -1; m.pos = Math.random() * m.r.long; m.age = 0; if (m.t === "walk") { const l = m.r.line, p = person(place(l[(l.length * Math.random()) | 0]), around); m.name = p.name; m.home = p.home; if (p.name === "runner") m.v = 2.7; else if (m.v > 2) m.v = 1.3; } return m; }
  function step(m, s) {
    m.age += s; m.pos += m.d * m.v * s; if (m.pos >= 0 && m.pos <= m.r.long) return;
    const end = m.d > 0 ? m.r.line.at(-1) : m.r.line[0], on = (lines[m.t].ends.get(near(end)) || []).filter(([r, d]) => r !== m.r && !(m.t === "car" && r.one && d < 0)); if (!on.length || Math.hypot(...end) > REACH() * 1.5) return void start(m); const way = m.home ? choose(m.home, place(end), on.map(([r, d]) => place(d > 0 ? r.line.at(-1) : r.line[0]))) : (Math.random() * on.length) | 0; if (way < 0) { m.d *= -1; m.pos = Math.max(0, Math.min(m.r.long, m.pos)); return; } [m.r, m.d] = on[way]; m.pos = m.d > 0 ? 0 : m.r.long;
  }
  function pose(m) {
    const { line, at } = m.r; let i = 1; while (i < at.length - 1 && at[i] < m.pos) i++; const [a, b] = [line[i - 1], line[i]], l = at[i] - at[i - 1] || 1, f = (m.pos - at[i - 1]) / l, x = ((b[0] - a[0]) / l) * m.d, y = ((b[1] - a[1]) / l) * m.d, turn = Math.atan2(-y, x); // y runs south
    const to = [a[0] + (b[0] - a[0]) * f - y * m.off * m.side, a[1] + (b[1] - a[1]) * f + x * m.off * m.side]; if (!m.at || Math.hypot(to[0] - m.at[0], to[1] - m.at[1]) > 14) { m.at = to; m.turn = turn; } else { m.at = [m.at[0] + (to[0] - m.at[0]) * 0.35, m.at[1] + (to[1] - m.at[1]) * 0.35]; m.turn += Math.atan2(Math.sin(turn - m.turn), Math.cos(turn - m.turn)) * 0.2; }
  }
  function beat(now) { timer = 0; if (!on()) { before = 0; return; } timer = setTimeout(() => requestAnimationFrame(beat), 1000 / FPS - 8); const s = before ? Math.min(0.1, (now - before) / 1000) : 0; before = now; for (const m of movers) { step(m, s); pose(m); } if (movers.length) map.triggerRepaint(); }
  const wake = () => { if (on() && !timer) timer = setTimeout(() => requestAnimationFrame(beat), 0); };
  let wait = 0, last = 0; const lay = () => { last = performance.now(); if (on()) { roads(); wake(); } };
  const again = () => { clearTimeout(wait); const now = performance.now(); if (now - last > 700 && last) { const c = map.getCenter(), w = world([c.lng, c.lat]); if (Math.hypot(w[0] - origin[0], w[1] - origin[1]) * k > REACH() / 2) return void lay(); } wait = setTimeout(lay, 250); }; // also while you keep walking
  map.on("moveend", again); map.on("sourcedata", (e) => { if (e.sourceId === "osm" && e.isSourceLoaded && !movers.length) again(); }); document.addEventListener("visibilitychange", wake);
  const live = () => fetch("/api/traffic").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.cars != null) { cars = Math.max(0.06, d.cars); again(); } }).catch(() => {}); live(); setInterval(() => { if (on()) live(); }, 600000);
  return {
    id: "traffic", type: "custom", renderingMode: "3d", wake: again, count: () => movers.reduce((a, m) => ({ ...a, [m.t]: (a[m.t] || 0) + 1 }), {}), who: () => movers.reduce((a, m) => (m.t === "walk" ? { ...a, [m.name]: (a[m.name] || 0) + 1 } : a), {}), some: () => movers.slice(0, 5).map((m) => m.at),
    async onAdd(_, g) {
      prog = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(prog, x); } g.linkProgram(prog);
      loc = Object.fromEntries(["a_pos", "a_ink", "a_norm", "i_at", "i_form", "i_tint"].map((n) => [n, g.getAttribLocation(prog, n)])); for (const n of ["u_m", "u_unit", "u_big", "u_grow", "u_day"]) loc[n] = g.getUniformLocation(prog, n); copies = g.createBuffer(); vao = g.createVertexArray();
      const bin = await fetch("/models.bin").then((r) => r.arrayBuffer()); mesh = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, mesh); g.bufferData(g.ARRAY_BUFFER, bin, g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, null); gl = g; again();
    },
    render(g, args) {
      if (!mesh || !movers.length || !on()) return; const z = map.getZoom(), m = args.defaultProjectionData.mainMatrix, metre = 1 / k, M = new Float32Array(16); for (let i = 0; i < 4; i++) { M[i] = m[i]; M[4 + i] = m[4 + i]; M[8 + i] = m[8 + i] * metre; M[12 + i] = m[i] * origin[0] + m[4 + i] * origin[1] + m[12 + i]; }
      const list = []; let n = 0; for (const name of new Set(movers.map((o) => o.name))) { const first = n; for (const o of movers) if (o.name === name && o.at && n < 200) data.set([o.at[0] * metre, o.at[1] * metre, o.t === "walk" ? Math.abs(Math.sin(o.pos * 2.4)) * 0.16 : 0, o.turn, Math.min(1, o.age * 2 + 0.05), Math.min(1, o.age * 2 + 0.05), metre, ...o.c], n++ * 10); if (n > first) list.push([model(name), first, n - first, name]); }
      g.useProgram(prog); g.bindVertexArray(vao); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.CULL_FACE); g.disable(g.BLEND); g.disable(g.STENCIL_TEST); g.bindBuffer(g.ARRAY_BUFFER, copies); g.bufferData(g.ARRAY_BUFFER, data.subarray(0, n * 10), g.STREAM_DRAW);
      g.uniformMatrix4fv(loc.u_m, false, M); g.uniform1f(loc.u_grow, 1); g.uniform1f(loc.u_day, shade());
      for (const [[, first, corners, unit], at, c, name] of list) { // people are drawn a good deal larger than life from afar, otherwise they are specks
        g.bindBuffer(g.ARRAY_BUFFER, mesh); for (const [l, s, t, norm, o] of [[loc.a_pos, 3, g.SHORT, false, 0], [loc.a_ink, 4, g.UNSIGNED_BYTE, true, 8], [loc.a_norm, 3, g.BYTE, true, 12]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, t, norm, 16, o); g.vertexAttribDivisor(l, 0); }
        g.bindBuffer(g.ARRAY_BUFFER, copies); for (const [l, s, o] of [[loc.i_at, 3, 0], [loc.i_form, 4, 12], [loc.i_tint, 3, 28]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, 40, at * 40 + o); g.vertexAttribDivisor(l, 1); }
        g.uniform1f(loc.u_unit, 1 / unit); g.uniform1f(loc.u_big, Math.max(["car", "van"].includes(name) ? 1 : 1.5, Math.min(!["car", "van", "cyclist"].includes(name) ? 3 : name === "cyclist" ? 2.6 : 1.5, 2 ** (18.8 - z)))); g.drawArraysInstanced(g.TRIANGLES, first, corners, c);
      }
      g.bindVertexArray(null);
    },
  };
}
