// The night map: flat inks, few labels. Tiles: OpenFreeMap (OpenMapTiles schema, data © OpenStreetMap contributors).
import { QUARTERS, floors } from "./quarters.js";
const HUES = [...new Set(QUARTERS.map((q) => q.colour))].flatMap((c) => [c, c]);
const INK = "#101d31", LAND = "#22344f", LAND2 = "#293d5b", WATER = "#2c7382", PARK = "#2f5a50", ROAD = "#5c7294", MAIN = "#8ea2bd", BIG = "#f2b134", PAPER = "#f6ead2";
const w = (...s) => ["interpolate", ["exponential", 1.5], ["zoom"], ...s];
const line = (id, classes, color, width, extra = {}) => ({ id, type: "line", source: "osm", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", classes]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width }, ...extra });
const label = (id, classes, size, minzoom, color = PAPER) => ({ id, type: "symbol", source: "osm", "source-layer": "place", minzoom, filter: ["in", ["get", "class"], ["literal", classes]], layout: { "text-field": ["coalesce", ["get", "name:nl"], ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": size, "text-transform": "uppercase", "text-letter-spacing": 0.08, "text-max-width": 8 }, paint: { "text-color": color, "text-halo-color": INK, "text-halo-width": 2 } });
const cls = (...c) => ["in", ["get", "class"], ["literal", c]];
const area = (id, layer, filter, paint, extra = {}) => ({ id, type: "fill", source: "osm", "source-layer": layer, ...(filter ? { filter } : {}), paint, ...extra });
// ---------- 3D: from this zoom on the houses stand up, fully grown a little further in ----------
export const RISE = [14.7, 15.6];
const H = ["get", "h"], LOW = ["coalesce", ["get", "low"], 0]; // true heights, site/houses (see README)
const tall = (from, add = 0) => ["interpolate", ["linear"], ["zoom"], RISE[0], 0, RISE[1], add ? ["+", from, add] : from];
const block = (id, paint) => ({ id, type: "fill-extrusion", source: "houses", "source-layer": "houses", minzoom: RISE[0], paint: { "fill-extrusion-vertical-gradient": false, ...paint } });
const gold = (id, paint) => ({ id, type: "fill-extrusion", source: "tagged", minzoom: RISE[0], paint: { "fill-extrusion-vertical-gradient": false, ...paint } });
const GH = ["max", 5, ["get", "h"]], GL = ["get", "low"];
export const SOLID = ["wall", "eave", "roof-3d", "gold-wall", "gold-eave", "gold-roof"];
/** Small printed patterns, drawn when the map first asks for them. */
export function pattern(id) {
  const [plain, late] = id.split("@"), [night, glow] = (late || "0/0").split("/").map(Number), day = plain.endsWith("-l"), name = day ? plain.slice(0, -2) : plain, k = (c) => tone((day && LIGHT[c]) || c, { night, glow }, day);
  const c = document.createElement("canvas"), S = name === "p-cobble" ? 24 : 64; c.width = c.height = S;
  const x = c.getContext("2d"); x.lineCap = "round"; x.lineJoin = "round";
  const P = {
    "p-wave": () => { x.strokeStyle = k("#1f5e6d"); x.lineWidth = 2.5; for (const [a, b] of [[6, 14], [38, 46]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 5, b - 6, a + 10, b); x.quadraticCurveTo(a + 15, b + 6, a + 20, b); x.stroke(); } },
    "p-wood": () => { for (const [a, b] of [[14, 20], [46, 12], [30, 48], [56, 44]]) { x.fillStyle = k("#14243b"); x.beginPath(); x.arc(a + 2, b + 2, 7, 0, 7); x.fill(); x.fillStyle = k("#4b8a63"); x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.fillStyle = k("#6bab75"); x.beginPath(); x.arc(a - 2, b - 2, 3, 0, 7); x.fill(); } },
    "p-grass": () => { x.strokeStyle = k("#4b8a63"); x.lineWidth = 2; for (const [a, b] of [[10, 18], [42, 10], [26, 44], [54, 50]]) { x.beginPath(); x.moveTo(a - 3, b - 4); x.lineTo(a, b); x.lineTo(a + 3, b - 5); x.stroke(); } },
    "p-grave": () => { x.fillStyle = k("#9fb0c6"); for (const [a, b] of [[10, 12], [42, 12], [26, 42], [56, 42]]) { x.fillRect(a - 1, b - 6, 3, 13); x.fillRect(a - 4, b - 3, 9, 3); } },
    "p-works": () => { x.strokeStyle = k("#1d2e48"); x.lineWidth = 3; for (let i = -64; i < 64; i += 16) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); } },
    // walls: rows of small windows, here and there one with the light on
    ...Object.fromEntries([["p-wall", "#3a5072", 0], ["p-wall-tower", "#55688a", 2], ["p-wall-gold", "#f6ead2", 3]].map(([id, wall, n]) => [id, () => {
      x.fillStyle = k(wall); x.fillRect(0, 0, 64, 64);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { x.fillStyle = (r * 5 + q * 3 + n * 2) % 7 === 0 || (night > 0.3 && (r * 3 + q * 7 + n) % 9 === 1) || (night > 0.7 && (r * 7 + q * 2 + n) % 11 === 3) ? (night > 0.3 ? "#ffc857" : "#f2b134") : k("#1b2b45"); x.fillRect(q * 16 + 5, r * 16 + 4, 6, 8); }
    }])),
    "p-cobble": () => { x.strokeStyle = k("#1d2e48"); x.lineWidth = 1.5; x.strokeRect(0, 0, 12, 12); x.strokeRect(12, 0, 12, 12); x.strokeRect(-6, 12, 12, 12); x.strokeRect(6, 12, 12, 12); x.strokeRect(18, 12, 12, 12); },
  }[name];
  if (!P) return null; P(); return x.getImageData(0, 0, S, S);
}
// light: the same print on bare paper. Every dark ink has one light partner.
const LIGHT = { [LAND]: "#efe0bd", [LAND2]: "#e6d3a8", [WATER]: "#7cc0c2", [PARK]: "#a8c88c", [ROAD]: "#fffaf0", [MAIN]: "#ffffff", "#3a5a5c": "#b9c9a6", "#4b8a63": "#7fb06a", "#3d5375": "#f7ecd2", "#b99a63": "#f0cf85", "#6c7f9e": "#c9c2b4", "#2f4565": "#d5c39b",
  "#4f688c": "#d3d8d9", "#587298": "#c8d0d4", "#627ca3": "#bcc7ce", "#6d87ae": "#b0bdc7", "#7b94b9": "#a3b3c0", "#4a5d7c": "#8b93a0", "#9fb0c6": "#e9dcc0", "#1f5e6d": "#4fa0a6", "#14243b": "#7a9c66", "#6bab75": "#93c47a", "#1d2e48": "#d6bf8f", "#3a5072": "#a9b5bf", "#55688a": "#98a8b6", "#1b2b45": "#5f738c" };
/** Layers that app.js adds itself. */
export const DYNAMIC = { dark: { chunks: { "fill-color": INK } }, light: { chunks: { "fill-color": "#fbf3e0" } } };
const TEXT = { [PAPER]: INK, [INK]: PAPER, "#f0b9a6": "#93301a", "#a9dbe0": "#0f4650", "#1f5e6d": "#bfe3e2" };
function day(l) {
  const swap = (v, map) => (Array.isArray(v) ? v.map((x) => swap(x, map)) : typeof v === "string" ? (v.startsWith("p-") ? `${v}-l` : map[v] || v) : v);
  const map = l.type === "symbol" ? (l.id === "shield" ? {} : TEXT) : l.type === "line" ? { ...LIGHT, [PAPER]: "#a98f58" } : LIGHT;
  return { ...l, paint: Object.fromEntries(Object.entries(l.paint || {}).map(([k, v]) => [k, swap(v, map)])) };
}
// after sunset: every flat ink a step towards night, the gold houses less than the rest, the words not at all
const DUSK = [240, 118, 58], NIGHT = { true: [0.36, 0.42, 0.64], false: [0.5, 0.54, 0.7] };
export function tone(hex, { night = 0, glow = 0 } = {}, light = false) {
  if (!/^#[0-9a-f]{6}$/i.test(hex) || (!night && !glow)) return hex; const gold = hex === BIG ? 0.45 : 1;
  return "#" + [0, 1, 2].map((i) => { let v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16); v += (DUSK[i] - v) * 0.2 * glow * gold; return Math.round(v * (1 - night * gold * (1 - NIGHT[light][i]))).toString(16).padStart(2, "0"); }).join("");
}
const evening = (l, sky, light) => { const go = (v) => (Array.isArray(v) ? v.map(go) : typeof v === "string" ? (v.startsWith("p-") ? `${v}@${sky.night}/${sky.glow}` : tone(v, sky, light)) : v); return { ...l, paint: Object.fromEntries(Object.entries(l.paint || {}).map(([k, v]) => [k, go(v)])) }; };
export const dynamic = (theme, sky = {}) => Object.fromEntries(Object.entries(DYNAMIC[theme]).map(([id, p]) => [id, Object.fromEntries(Object.entries(p).map(([k, v]) => [k, tone(v, sky, theme === "light")]))]));
export function style(mini = false, theme = "dark", lang = "nl", sky = { night: 0, glow: 0 }) {
  const s = base(mini), light = theme === "light"; if (light) s.layers = s.layers.map((l) => (l.type === "symbol" && sky.night > 0.4 ? l : day(l))); // pale words once the land is dark
  if (sky.night || sky.glow) s.layers = s.layers.map((l) => (l.type === "symbol" ? l : evening(l, sky, light)));
  for (const l of s.layers) if (JSON.stringify(l.layout?.["text-field"])?.includes("name:nl")) l.layout["text-field"] = ["coalesce", ["get", `name:${lang}`], ["get", "name:nl"], ["get", "name"]];
  return s;
}
const base = (mini) => ({
  version: 8,
  light: { anchor: "viewport", color: "#ffffff", intensity: 0.25, position: [1.3, 210, 40] },
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, ...(mini ? {} : { houses: { type: "vector", tiles: ["houses://{x}/{y}"], minzoom: 14, maxzoom: 14, attribution: 'Houses: Digitaal Vlaanderen, UrbIS, <a href="https://eubucco.com">EUBUCCO</a> | <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a>' }, quarters: { type: "geojson", data: floors(), tolerance: 0 }, tagged: { type: "geojson", data: { type: "FeatureCollection", features: [] } } }) },
  layers: [
    { id: "land", type: "background", paint: { "background-color": LAND } },
    { id: "built", type: "fill", source: "osm", "source-layer": "landuse", filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "industrial", "retail"]]], paint: { "fill-color": LAND2 } },
    { id: "wood", type: "fill", source: "osm", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": PARK, "fill-opacity": 0.7 } },
    { id: "park", type: "fill", source: "osm", "source-layer": "park", paint: { "fill-color": PARK, "fill-opacity": 0.5 } },
    ...(mini ? [] : [
      area("works", "landuse", cls("industrial", "railway", "quarry"), { "fill-pattern": "p-works", "fill-opacity": 0.55 }, { minzoom: 12 }),
      area("sand", "landcover", cls("sand"), { "fill-color": "#b99a63" }),
      area("grass-p", "landcover", cls("grass"), { "fill-pattern": "p-grass" }, { minzoom: 13 }),
      area("wood-p", "landcover", cls("wood"), { "fill-pattern": "p-wood" }, { minzoom: 12 }),
      area("graves", "landuse", cls("cemetery"), { "fill-color": "#3a5a5c" }), area("graves-p", "landuse", cls("cemetery"), { "fill-pattern": "p-grave" }, { minzoom: 13 }),
      area("pitch", "landuse", cls("pitch", "stadium", "track"), { "fill-color": "#4b8a63", "fill-outline-color": PAPER }, { minzoom: 12 }),
      area("square", "transportation", ["all", ["==", ["geometry-type"], "Polygon"], cls("path", "pier")], { "fill-color": "#3d5375" }, { minzoom: 13 }),
      area("square-p", "transportation", ["all", ["==", ["geometry-type"], "Polygon"], cls("path")], { "fill-pattern": "p-cobble", "fill-opacity": 0.6 }, { minzoom: 15 }),
      { id: "runway", type: "line", source: "osm", "source-layer": "aeroway", filter: cls("runway", "taxiway"), paint: { "line-color": "#6c7f9e", "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 9, 1, 16, 34] } },
    ]),
    // the water has a printed edge: an ink line a little off the colour
    { id: "water", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": WATER } },
    ...(mini ? [] : [area("water-p", "water", null, { "fill-pattern": "p-wave" }, { minzoom: 11 })]),
    { id: "water-edge", type: "line", source: "osm", "source-layer": "water", minzoom: 9, paint: { "line-color": INK, "line-width": w(9, 0.6, 16, 3), "line-translate": [2, 2] } },
    { id: "river", type: "line", source: "osm", "source-layer": "waterway", paint: { "line-color": WATER, "line-width": w(8, 0.5, 16, 4) } },
    // playgrounds, skateparks, pools, pitches and jetties have a floor of their own
    ...(mini ? [] : [{ id: "ground", type: "fill", source: "houses", "source-layer": "ground", minzoom: 14, paint: { "fill-color": ["match", ["get", "k"], 0, "#b7c0cc", 1, "#e0a86a", 2, "#5fc0d0", 3, "#5f9e62", "#9c6238"], "fill-outline-color": INK } }]),
    // houses like paper blocks: an ink shadow, a wall, and a roof printed a little higher; taller roofs are lighter
    ...(mini ? [] : [
      area("house-ink", "building", null, { "fill-color": INK, "fill-translate": [3, 3] }, { minzoom: 14.3 }),
      area("house", "building", null, { "fill-color": "#2f4565", "fill-outline-color": INK }, { minzoom: 13.5 }),
      area("roof", "building", null, { "fill-color": ["step", ["coalesce", ["get", "render_height"], 8], "#4f688c", 9, "#587298", 14, "#627ca3", 22, "#6d87ae", 40, "#7b94b9"], "fill-outline-color": INK, "fill-translate": ["interpolate", ["linear"], ["zoom"], 14.3, ["literal", [0, 0]], 17, ["literal", [-3, -5]]] }, { minzoom: 14.3 }),
      { id: "gold-flat", type: "fill", source: "tagged", minzoom: 14.3, paint: { "fill-color": "#d9a13a", "fill-outline-color": INK } },
    ]),
    line("rail", ["rail", "transit"], "#4a5d7c", w(9, 0.5, 16, 2.5), { paint: { "line-color": "#4a5d7c", "line-width": w(9, 0.5, 16, 2.5), "line-dasharray": [3, 2] } }),
    ...(mini ? [] : [line("path", ["path"], ROAD, w(14, 0.5, 18, 2), { minzoom: 14.5 }), line("street", ["minor", "service"], ROAD, w(12, 0.5, 18, 11), { minzoom: 12 })]),
    line("main-ink", ["primary", "secondary", "tertiary", "trunk"], INK, w(8, 1, 18, 24)),
    line("main", ["primary", "secondary", "tertiary", "trunk"], MAIN, w(8, 0.5, 18, 17)),
    line("big-ink", ["motorway"], INK, w(6, 1.8, 18, 30)),
    line("big", ["motorway"], BIG, w(6, 0.8, 18, 20)),
    ...(mini ? [] : [
      line("main-dash", ["primary", "secondary", "trunk"], PAPER, w(14.5, 0.6, 18, 2), { minzoom: 14.5, paint: { "line-color": PAPER, "line-width": w(14.5, 0.6, 18, 2), "line-dasharray": [6, 8] }, layout: {} }),
      line("big-dash", ["motorway"], INK, w(11, 0.5, 18, 2), { minzoom: 11, paint: { "line-color": INK, "line-width": w(11, 0.5, 18, 2), "line-dasharray": [6, 5] }, layout: {} }),
      line("rail-ink", ["rail", "transit"], INK, w(13, 2, 18, 9), { minzoom: 13 }), line("rail-tie", ["rail", "transit"], "#9fb0c6", w(13, 1.2, 18, 7), { minzoom: 13, layout: {}, paint: { "line-color": "#9fb0c6", "line-width": w(13, 1.2, 18, 7), "line-dasharray": [0.35, 0.9] } }),
      line("ferry", ["ferry"], PAPER, 1.4, { layout: {}, paint: { "line-color": PAPER, "line-width": 1.4, "line-dasharray": [3, 3], "line-opacity": 0.7 } }),
    ]),
    { id: "border", type: "line", source: "osm", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]], paint: { "line-color": PAPER, "line-width": 1.2, "line-dasharray": [4, 3], "line-opacity": 0.6 } },
    // the well-known quarters have a floor of their own colour
    ...(mini ? [] : [
      { id: "quarter", type: "fill", source: "quarters", minzoom: 12, filter: ["in", ["geometry-type"], ["literal", ["Polygon", "MultiPolygon"]]], paint: { "fill-color": ["match", ["get", "c"], ...HUES, "#9c6238"], "fill-antialias": false, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0.5, 14.5, 0.5, 15.5, 0.72] } },
      { id: "quarter-edge", type: "line", source: "quarters", minzoom: 12, filter: ["in", ["geometry-type"], ["literal", ["LineString", "MultiLineString"]]], layout: { "line-cap": "square" }, paint: { "line-color": ["match", ["get", "c"], ...HUES, "#9c6238"], "line-width": w(12, 1.2, 18, 9) } },
    ]),
    // the same houses standing up: windows on the walls, an ink line under the eaves, the roof in its own flat colour
    ...(mini ? [] : [
      block("wall", { "fill-extrusion-pattern": ["step", H, "p-wall", 30, "p-wall-tower"], "fill-extrusion-base": tall(LOW), "fill-extrusion-height": tall(H) }),
      block("eave", { "fill-extrusion-color": INK, "fill-extrusion-base": tall(H), "fill-extrusion-height": tall(H, 0.7) }),
      block("roof-3d", { "fill-extrusion-color": ["step", H, "#4f688c", 9, "#587298", 14, "#627ca3", 22, "#6d87ae", 40, "#7b94b9"], "fill-extrusion-base": tall(H, 0.7), "fill-extrusion-height": tall(H, 1.3) }),
      // a house with a place in it: cream walls and a gold roof, so it stands out from the blue city
      gold("gold-wall", { "fill-extrusion-pattern": "p-wall-gold", "fill-extrusion-base": tall(GL), "fill-extrusion-height": tall(GH, 1.4) }),
      gold("gold-eave", { "fill-extrusion-color": INK, "fill-extrusion-base": tall(GH, 1.4), "fill-extrusion-height": tall(GH, 2.2) }),
      gold("gold-roof", { "fill-extrusion-color": BIG, "fill-extrusion-base": tall(GH, 2.2), "fill-extrusion-height": tall(GH, 2.9) }),
    ]),
    ...(mini ? [] : [
      { id: "street-name", type: "symbol", source: "osm", "source-layer": "transportation_name", minzoom: 14.5, layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11 }, paint: { "text-color": PAPER, "text-halo-color": INK, "text-halo-width": 1.5 } },
      { id: "water-name", type: "symbol", source: "osm", "source-layer": "waterway", minzoom: 12, filter: cls("river", "canal"), layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name:nl"], ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-letter-spacing": 0.25, "symbol-spacing": 500 }, paint: { "text-color": "#a9dbe0", "text-halo-color": "#1f5e6d", "text-halo-width": 2 } },
      { id: "shield", type: "symbol", source: "osm", "source-layer": "transportation_name", minzoom: 9, filter: ["all", cls("motorway"), ["has", "ref"]], layout: { "symbol-placement": "line", "symbol-spacing": 420, "text-rotation-alignment": "viewport", "text-field": ["get", "ref"], "text-font": ["Noto Sans Bold"], "text-size": 12 }, paint: { "text-color": INK, "text-halo-color": BIG, "text-halo-width": 4 } },
      { id: "quarter-name", type: "symbol", source: "quarters", minzoom: 13, filter: ["==", ["geometry-type"], "Point"], layout: { "text-field": ["coalesce", ["get", "name:nl"], ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": w(13, 11, 17, 20), "text-transform": "uppercase", "text-letter-spacing": 0.1, "text-max-width": 9, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": PAPER, "text-halo-color": INK, "text-halo-width": 2.5 } },
      label("suburb", ["suburb", "neighbourhood"], 11, 12.5, "#f0b9a6"), label("village", ["village"], 11, 10.5), label("town", ["town"], 12, 8.5), label("city", ["city"], ["interpolate", ["linear"], ["zoom"], 5, 11, 12, 20], 4), label("country", ["country"], 13, 2),
    ]),
  ],
});
