// Draws the models of site/models.bin on the map: trees, statues, boats, cars, ramps and the signs on big buildings. Every copy is ten bytes in
// site/houses/x/y.bin; the graphics card repeats one model for all its copies, so tens of thousands stay smooth on a phone.
import { MODELS } from "./models.js"; import { state } from "./hours.js"; import { halo } from "./gloed.js";
const TINT = [[255, 250, 240], [217, 72, 43], [242, 177, 52], [59, 143, 160], [27, 43, 69], [139, 152, 168]], Z = 16384;
export const VERT = `#version 300 es
in vec3 a_pos; in vec4 a_ink; in vec3 a_norm; in vec3 i_at; in vec4 i_form; in vec3 i_tint; uniform mat4 u_m; uniform float u_unit; uniform float u_big; uniform float u_grow; uniform float u_day; uniform vec3 u_halo; out vec3 v;
void main() { float s = sin(i_form.x), c = cos(i_form.x); vec3 p = a_pos * u_unit * u_big * vec3(i_form.y, i_form.y, i_form.z); vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c); vec2 n = vec2(a_norm.x * c - a_norm.y * s, a_norm.x * s + a_norm.y * c);
  gl_Position = u_m * vec4(i_at.x + q.x * i_form.w, i_at.y - q.y * i_form.w, (p.z + i_at.z) * u_grow, 1.0); gl_Position.xy += u_halo.xy * gl_Position.w;
  float l = a_norm.z * 0.55 + n.x * -0.35 + n.y * -0.3; float tone = l > 0.38 ? 1.0 : l > 0.02 ? 0.88 : 0.72; v = mix(a_ink.rgb, i_tint, a_ink.a) * tone * u_day; if (u_halo.z > 0.0) v = vec3(1.0); }`;
export const FRAG = `#version 300 es
precision mediump float; in vec3 v; uniform float u_alpha; out vec4 o; void main() { o = vec4(v, 1.0) * u_alpha; }`;
/** Statues, fountains and memorials are drawn larger from further away (Julie: visible without zooming in a lot); close by nearly their true size. */
const TALL = new Set(["statue", "statue2", "statue3", "horse", "angel", "fountain", "memorial", "sculpture"]);
/** high = its true height: everything ends up about as tall on the screen; a low, wide fountain grows less. */
export const larger = (zoom, high) => Math.max(1.3, Math.min(18, (2 ** (19.2 - zoom) * 6) / Math.max(14, high)));
/** What you cannot walk through: [half its length, half its width], in metres. The crown of a tree hangs above your head. */
const SOLID = { hek: [1.5, 0.15], muurtje: [1.5, 0.15], volierewand: [1.5, 0.15], hek6: [3, 0.2], weidehek: [3, 0.2], zoomuur: [3, 0.2], buitenhek: [3, 0.2], tree: [0.4, 0.4], poplar: [0.4, 0.4], pine: [0.5, 0.5], car: [2.1, 1], van: [2.6, 1], container: [6, 1.3], playset: [3, 1.5], swing: [2, 0.6], ramp: [3, 2], funbox: [3.4, 1.6], statue: [1.2, 1.2], statue2: [1.2, 1.2], statue3: [1.2, 1.2], horse: [1, 1.8], angel: [1.5, 1.5], fountain: [3.2, 3.2], memorial: [2, 2], sculpture: [1.2, 1.2], lion: [0.8, 0.6], break: [2.3, 1], suv: [2.2, 1], sedan: [2.3, 1], cabrio: [2, 1], lantaarn: [0.15, 0.15], stoplicht: [0.2, 0.2], bank: [0.35, 0.9], vuilbak: [0.3, 0.3], brievenbus: [0.25, 0.3], glasbol: [0.75, 1.5], klok: [0.2, 0.2], fietsen: [1, 0.8], kraam: [1.2, 1.8], terras: [1.2, 1.2] };
/** Parked cars: from a distance four boxes, close by the real one. FINE: what only exists close by, and not at all on a slow device. */
const CARS = new Set(["car", "break", "suv", "sedan", "cabrio"]), FINE = new Set(["lantaarn", "stoplicht", "bank", "vuilbak", "brievenbus", "paaltje", "fietsen", "glasbol", "klok", "mast", "schouw", "schouwtje", "zonnepaneel", "koeling", "dakkapel", "lichtkoepel", "daktuin", "kraam", "fruit", "bloemen", "vogelkooien", "boeken", "terras", "zoobord", "bolder", "reddingsboei", "keerpost", "reling", "stootrand"]), PLANT = new Set(["tree", "poplar", "pine"]);
const KIND = MODELS.map(([n]) => (CARS.has(n) ? 2 : FINE.has(n) ? 1 : PLANT.has(n) ? 3 : 0)), FAR = MODELS.findIndex((m) => m[0] === "autover"), NR = Object.fromEntries(MODELS.map((m, i) => [m[0], i])), CLOSE = 16, BEELD = 255; // BEELD: a statue with a shape of its own, site/beelden.json
export function things(map, { from, light, shade, phone = () => false }) {
  let stamp = "", chosen = null, solids = [], statues = [], recipes = null, markets = null, workshop = null, gl, prog, loc, mesh, list = [], count = 0, origin = [0, 0], index = null; const tiles = new Map();
  const load = (k) => { const t = { data: null }; tiles.set(k, t); fetch(`/houses/${k}.bin?v=${stamp}`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { t.data = b && new Uint8Array(b); if (t.data) sort(t); fill(); }).catch(() => tiles.delete(k)); };
  /** What is only drawn close by lies ready per block of a tile, 8 by 8. */
  function sort(t) { const d = t.data; t.rest = []; t.near = Array.from({ length: 64 }, () => []); t.own = []; for (let o = 0; o < d.length; o += 10) { const m = d[o]; if (m === BEELD) t.own.push(o); else if (KIND[m] === 1 || KIND[m] === 2) t.near[(d[o + 7] >> 5) + (d[o + 9] >> 5) * 8].push(o); else if (m < MODELS.length) t.rest.push(o); } if (t.own.length && !recipes) { recipes = []; Promise.all([fetch("/beelden.json").then((r) => r.json()), import("./beelden.js")]).then(([l, w]) => { recipes = l; workshop = w; fill(); }).catch(() => {}); } }
  let view = "", block = "";
  /** The markets that are open at this moment, with their stalls. */
  const stalls = () => { if (!markets) { markets = []; fetch("/markten.json").then((r) => r.json()).then((l) => { markets = l.map(([hours, s]) => ({ hours, s: s.map(([lng, lat, turn, kind, c]) => { const q = Math.sin((lat * Math.PI) / 180); return [(lng + 180) / 360, 0.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI), turn, NR[kind], c]; }) })); fill(); }).catch(() => {}); } return markets.filter((m) => { try { return state(m.hours)?.open; } catch { return false; } }).flatMap((m) => m.s); };
  function look() {
    if (!index || !gl || map.getZoom() < from) return; const b = map.getBounds(), x = (l) => Math.floor(((l + 180) / 360) * Z), y = (l) => { const s = Math.sin((l * Math.PI) / 180); return Math.floor((0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Z); }, want = [];
    for (let i = x(b.getWest()); i <= x(b.getEast()); i++) for (let j = y(b.getNorth()); j <= y(b.getSouth()); j++) if (index.has(`${i}/${j}`)) want.push(`${i}/${j}`);
    if (want.length > 24) want.length = 24; const now = want.join(), c = map.getCenter(), here = map.getZoom() >= CLOSE && !light() ? `${Math.floor(((c.lng + 180) / 360) * Z * 8)}/${Math.floor(c.lat * 800)}` : ""; if (now === view && here === block) return; view = now; block = here; for (const k of want) if (!tiles.has(k)) load(k);
    for (const k of tiles.keys()) if (tiles.size > 90 && !want.includes(k)) tiles.delete(k); fill();
  }
  /** Puts the copies in view in one list per model. Only when other tiles come into view, never per frame. */
  function fill() {
    const keys = view.split(",").filter((k) => tiles.get(k)?.data); if (!gl || !keys.length) return; const few = light(), close = !!block, [ox, oy] = keys[0].split("/").map(Number); origin = [ox / Z, oy / Z];
    const c = map.getCenter(), q = Math.sin((c.lat * Math.PI) / 180), cx = ((c.lng + 180) / 360) * Z, cy = (0.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)) * Z, mile = (40075016.7 * Math.cos((c.lat * Math.PI) / 180)) / Z, R = phone() ? 260 : 460, take = [], own = [];
    for (const k of keys) { const t = tiles.get(k), [tx, ty] = k.split("/").map(Number), part = [t, tx, ty]; t.rest.forEach((o, i) => { if (!few || KIND[t.data[o]] !== 3 || i % 3 === 0) take.push([t.data[o], part, o]); }); // a slow device gets a third of the trees and no cars
      if (!few) t.near.forEach((l, i) => { const near = close && Math.hypot(tx + ((i % 8) + 0.5) / 8 - cx, ty + ((i >> 3) + 0.5) / 8 - cy) * mile < R; for (const o of l) { const m = t.data[o]; if (near) take.push([m, part, o]); else if (KIND[m] === 2) take.push([FAR, part, o]); } }); for (const o of t.own) own.push([part, o]); }
    const market = close ? stalls().filter(([x, y]) => Math.hypot(x * Z - cx, y * Z - cy) * mile < R * 1.3) : [], per = MODELS.map(() => 0); for (const [m] of take) per[m]++; for (const s of market) { per[NR.kraam]++; per[s[3]]++; }
    solids = []; statues = []; const start = []; let n = 0; per.forEach((v, i) => { start[i] = n; n += v; }); const f = new Float32Array((n + own.length) * 10), put = [...start];
    const write = (at, x, y, base, turn, s, z, col) => { const t = TINT[col] || TINT[0], j = at * 10; f[j] = x - origin[0]; f[j + 1] = y - origin[1]; f[j + 2] = base; f[j + 3] = turn; f[j + 4] = s; f[j + 5] = z; f[j + 6] = 1 / (mile * Z); f[j + 7] = t[0] / 255; f[j + 8] = t[1] / 255; f[j + 9] = t[2] / 255; };
    for (const [m, [t, tx, ty], o] of take) { const d = t.data, x = (tx + (d[o + 6] + d[o + 7] * 256) / 65535) / Z, y = (ty + (d[o + 8] + d[o + 9] * 256) / 65535) / Z, turn = (d[o + 2] / 255) * 6.28318, s = d[o + 3] / 50; write(put[m]++, x, y, d[o + 5], turn, s, d[o + 4] / 50, d[o + 1]); const h = SOLID[MODELS[d[o]][0]]; if (h && d[o + 5] === 0) solids.push([x, y, turn, h[0] * s, h[1] * s, MODELS[d[o]]]); }
    for (const [x, y, turn, kind, col] of market) { write(put[NR.kraam]++, x, y, 0, turn, 1, 1, col); write(put[kind]++, x, y, 0, turn, 1, 1, col); solids.push([x, y, turn, ...SOLID.kraam, MODELS[NR.kraam]]); }
    own.forEach(([[t, tx, ty], o], i) => { const d = t.data, x = (tx + (d[o + 6] + d[o + 7] * 256) / 65535) / Z, y = (ty + (d[o + 8] + d[o + 9] * 256) / 65535) / Z, turn = (d[o + 2] / 255) * 6.28318, r = recipes?.[d[o + 1] + d[o + 5] * 256]; write(n + i, x, y, 0, turn, 1, 1, 0); if (r) { statues.push({ x, y, at: n + i, r, size: Math.max(14, r[1], r[2] * 1.6) }); solids.push([x, y, turn, r[3], r[3], [null, 0, 0, 0, Math.max(14, r[1], r[2] * 1.6)]]); } });
    list = MODELS.map((m, i) => [m, start[i], per[i]]).filter((x) => x[2]); count = n + statues.length; gl.bindBuffer(gl.ARRAY_BUFFER, copies); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, null); map.triggerRepaint();
  }
  /** The shape of one statue, made the first time it comes into view: at most a few milliseconds of work per frame. */
  const shapes = new Map(); let spent = 0; function shape(g, r) { let s = shapes.get(r[0]); if (s || spent > (phone() ? 1.5 : 4)) return s; const t = performance.now(), { data, corners } = workshop.bake(r[0]), buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); shapes.set(r[0], (s = { buf, corners })); spent += performance.now() - t; return s; }
  let copies, vao; map.on("move", look); map.on("moveend", look);
  return {
    id: "things", type: "custom", renderingMode: "3d", refill: () => fill(), choose: (p) => { chosen = p && [(p.lng + 180) / 360, 0.5 - Math.log((1 + Math.sin((p.lat * Math.PI) / 180)) / (1 - Math.sin((p.lat * Math.PI) / 180))) / (4 * Math.PI)]; map.triggerRepaint(); }, solids: () => solids.map(([x, y, turn, l, w, [name, , , , top]]) => { const k = !name || TALL.has(name) ? larger(map.getZoom(), top) : 1; return [x, y, turn, l * k, w * k]; }), count: () => count, statues: () => ({ here: statues.length, made: shapes.size }),
    async onAdd(_, g) {
      const shader = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      prog = g.createProgram(); g.attachShader(prog, shader(g.VERTEX_SHADER, VERT)); g.attachShader(prog, shader(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog);
      loc = Object.fromEntries(["a_pos", "a_ink", "a_norm", "i_at", "i_form", "i_tint"].map((k) => [k, g.getAttribLocation(prog, k)])); for (const k of ["u_m", "u_unit", "u_big", "u_grow", "u_day", "u_halo", "u_alpha"]) loc[k] = g.getUniformLocation(prog, k); copies = g.createBuffer(); vao = g.createVertexArray();
      const [bin, ix] = await Promise.all([fetch("/models.bin").then((r) => r.arrayBuffer()), fetch("/houses/index.json").then((r) => r.json())]);
      mesh = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, mesh); g.bufferData(g.ARRAY_BUFFER, bin, g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, null); gl = g; stamp = ix.v || ""; index = new Set(ix.things); look();
    },
    render(g, args) {
      const z = map.getZoom(); if (!mesh || !count || z < from || map.getPitch() < 3) return; const grow = Math.min(1, (z - from) / 0.9), m = args.defaultProjectionData.mainMatrix, [x, y] = origin;
      const metre = 1 / (40075016.7 * Math.cos((map.getCenter().lat * Math.PI) / 180)), M = new Float32Array(16); for (let i = 0; i < 4; i++) { M[i] = m[i]; M[4 + i] = m[4 + i]; M[8 + i] = m[8 + i] * metre; M[12 + i] = m[i] * x + m[4 + i] * y + m[12 + i]; }
      g.useProgram(prog); g.bindVertexArray(vao); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.CULL_FACE); g.disable(g.BLEND); g.disable(g.STENCIL_TEST);
      g.uniformMatrix4fv(loc.u_m, false, M); g.uniform1f(loc.u_grow, grow); g.uniform1f(loc.u_day, shade()); g.uniform3f(loc.u_halo, 0, 0, 0); g.uniform1f(loc.u_alpha, 1);
      const draw = (buf, first, n, unit, big, start, c) => {
        g.bindBuffer(g.ARRAY_BUFFER, buf); const mine = (l, s, t, norm, o) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, t, norm, 16, o); g.vertexAttribDivisor(l, 0); }; mine(loc.a_pos, 3, g.SHORT, false, 0); mine(loc.a_ink, 4, g.UNSIGNED_BYTE, true, 8); mine(loc.a_norm, 3, g.BYTE, true, 12);
        g.bindBuffer(g.ARRAY_BUFFER, copies); const each = (l, s, o) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, 40, start * 40 + o); g.vertexAttribDivisor(l, 1); }; each(loc.i_at, 3, 0); each(loc.i_form, 4, 12); each(loc.i_tint, 3, 28);
        g.uniform1f(loc.u_unit, 1 / unit); g.uniform1f(loc.u_big, big); g.drawArraysInstanced(g.TRIANGLES, first, n, c);
      };
      for (const [[name, first, n, unit, top], start, c] of list) draw(mesh, first, n, unit, TALL.has(name) ? larger(z, top) : 1, start, c);
      spent = 0; for (const s of workshop ? statues : []) { const w = m[3] * s.x + m[7] * s.y + m[15]; if (w <= 0 || Math.abs((m[0] * s.x + m[4] * s.y + m[12]) / w) > 1.2 || Math.abs((m[1] * s.x + m[5] * s.y + m[13]) / w) > 1.5) continue; const o = shape(g, s.r); if (o) draw(o.buf, 0, o.corners, workshop.STEPS, larger(z, s.size), s.at, 1); } if (spent > 1.5) map.triggerRepaint();
      if (chosen) { const s = statues.find((s) => Math.hypot(s.x - chosen[0], s.y - chosen[1]) < 14 / (40075016.7 * 0.63)), o = s && workshop && shape(g, s.r); if (o) halo(g, () => draw(o.buf, 0, o.corners, workshop.STEPS, larger(z, s.size), s.at, 1), (x, y, k) => { g.uniform3f(loc.u_halo, x, y, 1); g.uniform1f(loc.u_alpha, k); }); }
      g.bindVertexArray(null);
    },
  };
}
