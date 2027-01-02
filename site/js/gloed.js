// The white outline around the thing you picked (Julie: white, Sjarel has the yellow one): a building or a statue. First the thing itself is marked
// in the stencil, then it is drawn again a few pixels to every side, only outside that mark. So it is as sharp as ink, and costs nothing when nothing is picked.
const BIT = 0x80, DIRS = Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)]), RINGS = [[3, 1], [6, 0.45], [9.5, 0.2]];
/** draw() draws the thing once; shift(x, y, alpha) sets where (in parts of the screen) and how strong. */
export function halo(g, draw, shift) {
  const w = g.drawingBufferWidth, h = g.drawingBufferHeight, k = w / g.canvas.clientWidth;
  g.disable(g.DEPTH_TEST); g.depthMask(false); g.disable(g.CULL_FACE); g.enable(g.STENCIL_TEST); g.stencilMask(BIT); g.clearStencil(0); g.clear(g.STENCIL_BUFFER_BIT);
  g.stencilFunc(g.NOTEQUAL, BIT, BIT); g.stencilOp(g.KEEP, g.KEEP, g.REPLACE); g.colorMask(false, false, false, false); shift(0, 0, 0); draw();
  g.colorMask(true, true, true, true); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  for (const [r, a] of RINGS) for (const [x, y] of DIRS) { shift((x * r * k * 2) / w, (y * r * k * 2) / h, a); draw(); }
  g.clear(g.STENCIL_BUFFER_BIT); g.stencilMask(255); g.disable(g.STENCIL_TEST); g.disable(g.BLEND);
}
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** A roof in triangles: cut off one ear at a time. */
export function ears(ring) {
  const p = ring.slice(), out = []; if (area(p) < 0) p.reverse(); const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let tries = 0; p.length > 3 && tries < p.length; ) { const n = p.length, i = tries, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]; if (turn(a, b, c) > 0 && !p.some((q) => q !== a && q !== b && q !== c && turn(a, b, q) >= 0 && turn(b, c, q) >= 0 && turn(c, a, q) >= 0)) { out.push(a, b, c); p.splice(i, 1); tries = 0; } else if (turn(a, b, c) === 0) { p.splice(i, 1); tries = 0; } else tries++; }
  if (p.length === 3) out.push(...p); return out;
}
/** The layer for buildings. set([[h, low, [lng, lat, ...]], ...]) picks one, set(null) lets go. */
export function gloed(map, { from }) {
  let g, prog, loc, buf, vao, n = 0, origin = [0, 0], next = null;
  const world = (lng, lat) => { const s = Math.sin((lat * Math.PI) / 180); return [(lng + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; };
  function fill() {
    if (!g || next === null) return; const out = []; n = 0; if (next.length) { origin = world(next[0][2][0], next[0][2][1]); const metre = 40075016.7 * Math.cos((next[0][2][1] * Math.PI) / 180);
      for (const [h, low, flat] of next) { const ring = []; for (let i = 0; i < flat.length; i += 2) { const [x, y] = world(flat[i], flat[i + 1]); ring.push([(x - origin[0]) * metre, (y - origin[1]) * metre]); } if (ring.length > 1 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]) ring.pop(); const top = Math.max(5, h) + 2.9, lo = low || 0;
        ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; out.push(...a, lo, ...b, lo, ...b, top, ...a, lo, ...b, top, ...a, top); }); for (const q of ears(ring)) out.push(...q, top); } }
    n = out.length / 3; g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, null); next = null; map.triggerRepaint();
  }
  return {
    id: "gloed", type: "custom", renderingMode: "2d", set(l) { next = l || []; fill(); }, count: () => n,
    onAdd(_, gl) {
      g = gl; const shader = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      prog = g.createProgram(); g.attachShader(prog, shader(g.VERTEX_SHADER, "#version 300 es\nin vec3 a; uniform mat4 m; uniform vec2 s; uniform float up; void main() { gl_Position = m * vec4(a.xy, a.z * up, 1.0); gl_Position.xy += s * gl_Position.w; }"));
      g.attachShader(prog, shader(g.FRAGMENT_SHADER, "#version 300 es\nprecision mediump float; uniform float k; out vec4 o; void main() { o = vec4(k); }")); g.linkProgram(prog); loc = Object.fromEntries(["m", "s", "up", "k"].map((u) => [u, g.getUniformLocation(prog, u)]));
      buf = g.createBuffer(); vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); const a = g.getAttribLocation(prog, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, null); fill();
    },
    render(_, args) {
      const z = map.getZoom(); if (!n || z < from) return; const m = args.defaultProjectionData.mainMatrix, metre = 1 / (40075016.7 * Math.cos((map.getCenter().lat * Math.PI) / 180)), M = new Float32Array(16);
      for (let i = 0; i < 4; i++) { M[i] = m[i] * metre; M[4 + i] = m[4 + i] * metre; M[8 + i] = m[8 + i] * metre; M[12 + i] = m[i] * origin[0] + m[4 + i] * origin[1] + m[12 + i]; }
      g.useProgram(prog); g.bindVertexArray(vao); g.uniformMatrix4fv(loc.m, false, M); g.uniform1f(loc.up, map.getPitch() < 3 ? 0 : Math.max(0, Math.min(1, (z - 14.7) / 0.9)));
      halo(g, () => g.drawArrays(g.TRIANGLES, 0, n), (x, y, k) => { g.uniform2f(loc.s, x, y); g.uniform1f(loc.k, k); }); g.bindVertexArray(null);
    },
  };
}
