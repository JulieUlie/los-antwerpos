// Models for the quays of Antwerp: sheds, walking terrace, pontoons, ships, the things along the edge. Built into site/models.bin by scripts/build-models.mjs, placed by scripts/open-data/kade.mjs.
// Every model is a function that gets the tools of build-models.mjs. Metres, z up, x is the long direction; the sheds look landwards, towards +x. Pieces that stand in a row are 5 cm longer than their step.
const IRON = "#33435e", GLASS = "#8fc3d6", NIGHT = "#22304a", BLUE = "#8b98a8"; // BLUE: the blue stone of the quay edge
/** A railing along x: posts, a top rail and one in the middle. */
const rail = ({ box, loft, rect }, long, y, z, k, top = k, step = 2.5) => { box(0, y, z + 1, long, 0.14, 0.1, top); box(0, y, z + 0.5, long, 0.06, 0.06, k); for (let x = -long / 2 + step / 2; x < long / 2; x += step) loft(rect(x, y, z, 0.08, 0.08), rect(x, y, z + 1, 0.08, 0.08), k, false); };
/** A post without a lid: eight triangles. */
const post = ({ loft, rect }, x, y, z, w, h, k, top = w) => loft(rect(x, y, z, w, w), rect(x, y, z + h, top, top), k, false);
/** A floor plan pulled up, every corner with its own height. */
const raise = ({ quad, tri }, low, high, wall, roof) => { const n = low.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(low[i], low[j], high[j], high[i], wall); } for (let i = 1; i < n - 1; i++) tri(high[0], high[i], high[i + 1], roof); };
export const KADE = {
  // one bay of the iron sheds (afdaken 20-23): 12 m along the quay, 41 m deep, a saddle roof on thin columns with a light strip in the ridge and a front on the side of the town
  afdak: (h) => { const { quad, tri, box } = h, D = 20.5, W = 6.05, E = 5.6, T = 8;
    quad([-D, -W, E], [D, -W, E], [D, 0, T], [-D, 0, T], "#7d90a8"); quad([D, W, E], [-D, W, E], [-D, 0, T], [D, 0, T], "#7d90a8"); box(0, 0, T - 0.15, 34, 1.9, 0.4, GLASS, 33, 1);
    tri([D, -W, E], [D, W, E], [D, 0, T], "stone"); tri([-D, W, E], [-D, -W, E], [-D, 0, T], IRON); for (const x of [-D + 0.1, -6.5, 6.5, D - 0.1]) { box(x, 0, E - 0.35, 0.24, W * 2, 0.3, IRON); for (const y of [-5.8, 5.8]) post(h, x, y, 0, 0.75, E - 0.1, IRON, 0.26); }
    for (const y of [-W, W]) box(0, y, E - 0.18, D * 2 + 0.4, 0.3, 0.3, "ink"); box(D + 0.15, 0, E + 0.75, 0.12, 0.9, 0.9, "gold", 0.12, 0.5); },
  // ten metres of the terrace for walking: a floor on iron girders, six metres up, a railing on both sides with a wooden top
  wandelterras: (h) => { const { box } = h, L = 10.05; box(0, 0, 5.75, L, 9.4, 0.25, "stone"); for (const y of [-4.3, 4.3]) { box(0, y, 5.2, L, 0.3, 0.55, IRON); post(h, 0, y, 0, 0.9, 5.2, IRON, 0.34); rail(h, L, y * 1.065, 6, IRON, "wood"); } box(0, 0, 5.3, 0.3, 8.6, 0.45, IRON); },
  // the same, four metres wide: where the terrace crosses to the street
  wandelbrug: (h) => { const { box } = h, L = 10.05; box(0, 0, 5.75, L, 4, 0.25, "stone"); for (const y of [-1.7, 1.7]) { box(0, y, 5.2, L, 0.25, 0.55, IRON); post(h, 0, y, 0, 0.7, 5.2, IRON, 0.3); rail(h, L, y * 1.13, 6, IRON, "wood"); } },
  // stairs from the street (-x) to the terrace (+x), 15 m long, twelve steps for the thirty-three real ones
  kaaitrap: (h) => { const { box, bar } = h; for (let i = 0; i < 12; i++) box(-6.875 + i * 1.25, 0, 0, 1.25, 3, (i + 1) * 0.5, i % 2 ? "stone" : "cream"); for (const y of [-1.4, 1.4]) { bar([-7.4, y, 1.4], [7.4, y, 7], 0.14, IRON); for (const x of [-7, -2.3, 2.3, 7]) post(h, x, y, 0, 0.1, 4 + x * 0.4, IRON); } },
  // the slope up from the Steenplein with the flat part over the arcade of six arches: its real outline, in metres east and north of its middle; always placed with turn 0
  helling: (h) => { const { quad, tri } = h, M = ([x, y], z) => [x - 21, y + 6, z], south = [[59.4, -12.1], [53.9, -15.8], [43, -19.3], [37.4, -19.4], [31.8, -18.5], [20.5, -13.6]], north = [[51.9, -2.6], [46.6, -6.2], [42, -7.3], [39.5, -7.7], [34.2, -6.8], [25, -3]], c = south.map((p, i) => [(p[0] + north[i][0]) / 2, (p[1] + north[i][1]) / 2]), at = [0]; for (let i = 1; i < 6; i++) at.push(at[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const z = at.map((v) => 0.1 + (5.9 * v) / at[5]); for (let i = 1; i < 6; i++) { const a = i - 1, [A, B, C, D] = [south[a], south[i], north[i], north[a]]; quad(M(A, z[a]), M(D, z[a]), M(C, z[i]), M(B, z[i]), BLUE); for (const [p, q] of [[A, B], [D, C]]) { const s = p === A ? 1 : -1, l = [M(p, 0), M(q, 0), M(q, z[i]), M(p, z[a])], u = [M(p, z[a]), M(q, z[i]), M(q, z[i] + 1), M(p, z[a] + 1)]; s > 0 ? quad(l[1], l[0], l[3], l[2], "cream") : quad(...l, "cream"); s > 0 ? quad(u[1], u[0], u[3], u[2], "stone") : quad(...u, "stone"); } }
    const P = [[-4.1, -3.4], [17.3, -12.3], [21.8, -1.6], [0.7, 7.6]]; raise(h, P.map((p) => M(p, 0)), P.map((p) => M(p, 6)), "cream", BLUE); raise(h, [[17.3, -12.3], [20.5, -13.6], [25, -3], [21.8, -1.6]].map((p) => M(p, 5)), [[17.3, -12.3], [20.5, -13.6], [25, -3], [21.8, -1.6]].map((p) => M(p, 6)), "stone", BLUE);
    for (const [p, q] of [[P[3], P[0]], [[21.8, -1.6], P[3]]]) quad(M(p, 6), M(q, 6), M(q, 7), M(p, 7), "stone");
    for (const [p, q] of [[P[2], P[3]], [P[0], P[1]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], f = (u, w) => M([p[0] + e[0] * u + e[1] * 0.08, p[1] + e[1] * u - e[0] * 0.08], w); for (let i = 0; i < 6; i++) { const u = ((i + 0.5) * l) / 6, a = f(u - 1.25, 0), b = f(u + 1.25, 0), d = f(u + 1.25, 3.2), g = f(u - 1.25, 3.2); quad(a, b, d, g, NIGHT); quad(g, d, f(u + 0.75, 4.1), f(u - 0.75, 4.1), NIGHT); } } },
  // along the water
  kaairand: ({ box, quad }) => { box(0, 0, 0, 10.05, 1.3, 0.3, BLUE); for (const x of [-4, -2, 0, 2, 4]) quad([x - 0.04, -0.65, 0.31], [x + 0.04, -0.65, 0.31], [x + 0.04, 0.65, 0.31], [x - 0.04, 0.65, 0.31], "ink"); },
  bolder: ({ pipe }) => { pipe(0, 0, 0, 0.3, 0.6, "ink", 0.2, 6); pipe(0, 0, 0.5, 0.26, 0.2, "ink", 0.44, 6); pipe(0, 0, 0.7, 0.44, 0.12, "cream", 0.3, 6); },
  reddingsboei: (h) => { const { box, quad } = h; post(h, 0, 0, 0, 0.12, 1.1, "white"); box(-0.03, 0, 0.9, 0.06, 0.95, 1, "red"); const p = (i, r, x) => [x, Math.cos((i * Math.PI) / 4) * r, 1.4 + Math.sin((i * Math.PI) / 4) * r]; for (let i = 0; i < 8; i++) quad(p(i, 0.42, 0.03), p(i + 1, 0.42, 0.03), p(i + 1, 0.22, 0.05), p(i, 0.22, 0.05), i % 2 ? "gold" : "white"); },
  keermuur: ({ box }) => { box(0, 0, 0, 10.05, 0.4, 1.2, "stone"); box(0, 0, 1.2, 10.05, 0.6, 0.15, BLUE); },
  keerpost: ({ box }) => { box(0, 0, 0, 0.9, 0.9, 1.5, "stone"); box(0, 0, 1.5, 1.1, 1.1, 0.18, BLUE); },
  // on the pontoons
  reling: (h) => rail(h, 5.05, 0, 0, "stone", "white", 1.7),
  stootrand: ({ box }) => { box(0, 0, 0, 5.05, 0.4, 0.35, "ink"); box(0, 0, 0.35, 5.05, 0.2, 0.06, "gold"); },
  loopbrug: (h) => { const { box, bar } = h; box(0, 0, 0.1, 7.55, 2.6, 0.2, "stone"); for (const y of [-1.35, 1.35]) { box(0, y, 0.1, 7.55, 0.14, 0.24, "white"); box(0, y, 1.5, 7.55, 0.14, 0.16, "white"); for (const x of [-3.7, 0]) { post(h, x, y, 0.3, 0.12, 1.2, "white"); bar([x, y, 0.3], [x + 3.7, y, 1.5], 0.1, "white"); } } },
  pontondak: (h) => { const { box, quad } = h; box(0, 0, 3.4, 10.05, 8, 0.3, "white"); box(0, 0, 3.25, 10.05, 7.6, 0.15, "ink"); for (const x of [-3.5, 3.5]) for (const y of [-3, 3]) post(h, x, y, 0, 0.22, 3.3, IRON); quad([-4.6, -3.1, 0.2], [4.6, -3.1, 0.2], [4.6, -3.1, 2.7], [-4.6, -3.1, 2.7], GLASS); box(0, -2.5, 0.4, 5, 0.45, 0.1, "wood"); for (const x of [-2, 2]) post(h, x, -2.5, 0, 0.1, 0.4, IRON); },
  wachtruimte: (h) => { const { box } = h; box(0, 0, 0, 12, 4, 0.3, "stone"); box(0, 0, 0.3, 11.4, 3.4, 2.5, GLASS); for (const x of [-5.7, -2.85, 0, 2.85, 5.7]) box(x, 0, 0.3, 0.16, 3.5, 2.5, "ink"); box(0, 0, 2.8, 13, 5.2, 0.16, "ink"); box(0, 0, 2.96, 13, 5.2, 0.25, "white"); box(1.4, 0, 0.3, 1.5, 3.56, 2.1, "gold"); },
  meerpaal: ({ pipe }) => { pipe(0, 0, 0, 0.5, 4.3, BLUE, 0.5, 7); pipe(0, 0, 4.3, 0.52, 0.7, "gold", 0.52, 7); },
  boei: ({ pipe, box }) => { pipe(0, 0, 0, 1.1, 0.7, "tint", 1.1, 8); pipe(0, 0, 0.7, 0.8, 2.6, "tint", 0.2, 6); box(0, 0, 3.3, 0.5, 0.5, 0.5, "ink"); },
  boeigroen: ({ pipe }) => { pipe(0, 0, 0, 1.1, 0.7, "green", 1.1, 8); pipe(0, 0, 0.7, 0.8, 2.6, "green", 0.2, 6); pipe(0, 0, 3.3, 0.5, 0.8, "green", 0.02, 6); },
  // an inland barge of 60 m; the bow points to +x
  binnenschip: ({ hull, box, pipe }) => { hull(60, 7.4, 2, "tint", "ink"); box(4, 0, 2, 37, 5.8, 0.9, "stone"); for (let i = 0; i < 6; i++) box(-11.5 + i * 6.2, 0, 2.9, 5.4, 5.9, 0.3, "grey", 5.4, 5); box(-22.5, 0, 2, 8, 5.4, 1.7, "white"); box(-20.5, 0, 3.7, 3.6, 4, 1.9, "white"); box(-20.5, 0, 4.4, 3.7, 4.1, 0.8, "ink"); box(-20.5, 0, 5.6, 4.4, 4.8, 0.2, "cream"); box(-22.5, 0, 2.7, 6.4, 5.5, 0.5, "ink"); pipe(25, 0, 2, 0.1, 3.5, "white", 0.06, 4); },
  // on the Steenplein
  flandria: ({ loft, box }) => { const plan = (s, z, r = 1) => [[-10.5 * r, -1.4, z], [-9.3 * r, -3 * s, z], [10.4 * r, -3 * s, z], [10.4 * r, 3 * s, z], [-9.3 * r, 3 * s, z], [-10.5 * r, 1.4, z]]; loft(plan(0.94, 0, 0.98), plan(0.94, 0.8, 0.98), "cream", false); loft(plan(0.9, 0.8, 0.97), plan(0.9, 3.1, 0.97), NIGHT, false); for (const x of [-6, -2, 2, 6]) box(x, 0, 0.8, 0.25, 5.5, 2.3, "white"); loft(plan(1.12, 3.1, 1.04), plan(1.12, 3.55, 1.04), "white"); box(1, 0, 3.55, 13, 2.4, 0.45, "stone"); },
  paviljoen: ({ box }) => { box(0, 0, 0, 8.6, 5.1, 0.35, "stone"); box(0, 0, 0.35, 8.2, 4.7, 3.4, NIGHT); for (const x of [-4.05, -1.35, 1.35, 4.05]) box(x, 0, 0.35, 0.22, 4.85, 3.4, "cream"); box(0, 0, 3.75, 9.1, 5.6, 0.18, "ink"); box(0, 0, 3.93, 9.1, 5.6, 0.45, "cream"); },
};
/** Colours of the floors, for the layer "ground" in site/js/mapstyle.js. */
export const FLOORS = [5, "#aab6c4", 6, "#8b98a8", 7, "#101d31", 8, "#3d5375"];
