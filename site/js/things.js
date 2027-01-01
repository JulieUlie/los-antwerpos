// Draws the models of site/models.bin on the map: trees, statues, boats, cars, ramps and the signs on big buildings. Every copy is ten bytes in
// site/houses/x/y.bin; the graphics card repeats one model for all its copies, so tens of thousands stay smooth on a phone.
import { MODELS } from "./models.js";
const TINT = [[255, 250, 240], [217, 72, 43], [242, 177, 52], [59, 143, 160], [27, 43, 69], [139, 152, 168]], Z = 16384;
export const VERT = `#version 300 es
in vec3 a_pos; in vec4 a_ink; in vec3 a_norm; in vec3 i_at; in vec4 i_form; in vec3 i_tint; uniform mat4 u_m; uniform float u_unit; uniform float u_big; uniform float u_grow; uniform float u_day; out vec3 v;
void main() { float s = sin(i_form.x), c = cos(i_form.x); vec3 p = a_pos * u_unit * u_big * vec3(i_form.y, i_form.y, i_form.z); vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c); vec2 n = vec2(a_norm.x * c - a_norm.y * s, a_norm.x * s + a_norm.y * c);
  gl_Position = u_m * vec4(i_at.x + q.x * i_form.w, i_at.y - q.y * i_form.w, (p.z + i_at.z) * u_grow, 1.0);
  float l = a_norm.z * 0.55 + n.x * -0.35 + n.y * -0.3; float tone = l > 0.38 ? 1.0 : l > 0.02 ? 0.88 : 0.72; v = mix(a_ink.rgb, i_tint, a_ink.a) * tone * u_day; }`;
export const FRAG = `#version 300 es
precision mediump float; in vec3 v; out vec4 o; void main() { o = vec4(v, 1.0); }`;
/** Statues, fountains and memorials are drawn larger from further away (Julie: visible without zooming in a lot); close by nearly their true size. */
const TALL = new Set(["statue", "statue2", "statue3", "horse", "angel", "fountain", "memorial", "sculpture"]);
/** high = its true height: everything ends up about as tall on the screen; a low, wide fountain grows less. */
export const larger = (zoom, high) => Math.max(1.3, Math.min(18, (2 ** (19.2 - zoom) * 6) / (high < 4 ? 14 : high)));
export function things(map, { from, light, shade }) {
  let gl, prog, loc, mesh, list = [], count = 0, origin = [0, 0], index = null; const tiles = new Map();
  const load = (k) => { const t = { data: null }; tiles.set(k, t); fetch(`/houses/${k}.bin`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { t.data = b && new Uint8Array(b); fill(); }).catch(() => tiles.delete(k)); };
  let view = "";
  function look() {
    if (!index || !gl || map.getZoom() < from) return; const b = map.getBounds(), x = (l) => Math.floor(((l + 180) / 360) * Z), y = (l) => { const s = Math.sin((l * Math.PI) / 180); return Math.floor((0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Z); }, want = [];
    for (let i = x(b.getWest()); i <= x(b.getEast()); i++) for (let j = y(b.getNorth()); j <= y(b.getSouth()); j++) if (index.has(`${i}/${j}`)) want.push(`${i}/${j}`);
    if (want.length > 24) want.length = 24; const now = want.join(); if (now === view) return; view = now; for (const k of want) if (!tiles.has(k)) load(k);
    for (const k of tiles.keys()) if (tiles.size > 40 && !want.includes(k)) tiles.delete(k); fill();
  }
  /** Puts the copies in view in one list per model. Only when other tiles come into view, never per frame. */
  function fill() {
    const keys = view.split(",").filter((k) => tiles.get(k)?.data); if (!gl || !keys.length) return; const few = light(), per = MODELS.map(() => 0), [ox, oy] = keys[0].split("/").map(Number); origin = [ox / Z, oy / Z];
    const use = (d, o) => !few || d[o] > 3 || (d[o] < 3 && (o / 10) % 3 === 0); // a slow device gets a third of the trees and no cars
    for (const k of keys) { const d = tiles.get(k).data; for (let o = 0; o < d.length; o += 10) if (use(d, o)) per[d[o]]++; }
    const start = []; let n = 0; per.forEach((c, i) => { start[i] = n; n += c; }); const f = new Float32Array(n * 10), put = [...start];
    for (const k of keys) { const d = tiles.get(k).data, [tx, ty] = k.split("/").map(Number), metre = 1 / (40075016.7 * Math.cos(Math.atan(Math.sinh(Math.PI * (1 - (2 * ty + 1) / Z)))));
      for (let o = 0; o < d.length; o += 10) { if (!use(d, o)) continue; const t = TINT[d[o + 1]] || TINT[0]; f.set([(tx - ox + (d[o + 6] + d[o + 7] * 256) / 65535) / Z, (ty - oy + (d[o + 8] + d[o + 9] * 256) / 65535) / Z, d[o + 5], (d[o + 2] / 255) * 6.28318, d[o + 3] / 50, d[o + 4] / 50, metre, t[0] / 255, t[1] / 255, t[2] / 255], put[d[o]]++ * 10); } }
    list = MODELS.map((m, i) => [m, start[i], per[i]]).filter((x) => x[2]); count = n; gl.bindBuffer(gl.ARRAY_BUFFER, copies); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, null); map.triggerRepaint();
  }
  let copies, vao; map.on("move", look); map.on("moveend", look);
  return {
    id: "things", type: "custom", renderingMode: "3d", refill: () => fill(), count: () => count,
    async onAdd(_, g) {
      const shader = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      prog = g.createProgram(); g.attachShader(prog, shader(g.VERTEX_SHADER, VERT)); g.attachShader(prog, shader(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog);
      loc = Object.fromEntries(["a_pos", "a_ink", "a_norm", "i_at", "i_form", "i_tint"].map((k) => [k, g.getAttribLocation(prog, k)])); for (const k of ["u_m", "u_unit", "u_big", "u_grow", "u_day"]) loc[k] = g.getUniformLocation(prog, k); copies = g.createBuffer(); vao = g.createVertexArray();
      const [bin, ix] = await Promise.all([fetch("/models.bin").then((r) => r.arrayBuffer()), fetch("/houses/index.json").then((r) => r.json())]);
      mesh = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, mesh); g.bufferData(g.ARRAY_BUFFER, bin, g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, null); gl = g; index = new Set(ix.things); look();
    },
    render(g, args) {
      const z = map.getZoom(); if (!mesh || !count || z < from || map.getPitch() < 3) return; const grow = Math.min(1, (z - from) / 0.9), m = args.defaultProjectionData.mainMatrix, [x, y] = origin;
      const metre = 1 / (40075016.7 * Math.cos((map.getCenter().lat * Math.PI) / 180)), M = new Float32Array(16); for (let i = 0; i < 4; i++) { M[i] = m[i]; M[4 + i] = m[4 + i]; M[8 + i] = m[8 + i] * metre; M[12 + i] = m[i] * x + m[4 + i] * y + m[12 + i]; }
      g.useProgram(prog); g.bindVertexArray(vao); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.CULL_FACE); g.disable(g.BLEND); g.disable(g.STENCIL_TEST);
      g.uniformMatrix4fv(loc.u_m, false, M); g.uniform1f(loc.u_grow, grow); g.uniform1f(loc.u_day, shade());
      for (const [[name, first, n, unit, top], start, c] of list) {
        g.bindBuffer(g.ARRAY_BUFFER, mesh); const mine = (l, s, t, norm, o) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, t, norm, 16, o); g.vertexAttribDivisor(l, 0); }; mine(loc.a_pos, 3, g.SHORT, false, 0); mine(loc.a_ink, 4, g.UNSIGNED_BYTE, true, 8); mine(loc.a_norm, 3, g.BYTE, true, 12);
        g.bindBuffer(g.ARRAY_BUFFER, copies); const each = (l, s, o) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, 40, start * 40 + o); g.vertexAttribDivisor(l, 1); }; each(loc.i_at, 3, 0); each(loc.i_form, 4, 12); each(loc.i_tint, 3, 28);
        g.uniform1f(loc.u_unit, 1 / unit); g.uniform1f(loc.u_big, TALL.has(name) ? larger(z, name === "sculpture" ? 13 : top) : 1); g.drawArraysInstanced(g.TRIANGLES, first, n, c);
      }
      g.bindVertexArray(null);
    },
  };
}
