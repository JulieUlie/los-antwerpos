import * as maplibre from "/vendor/maplibre-gl.mjs";
import { CAT, CATEGORIES, GROUPS } from "./categories.js";
import { ICON, LABEL, facts, offerOf } from "./offers.js";
import { dynamic, RISE, SOLID, pattern, ratio, style } from "./mapstyle.js";
import { sky } from "./sun.js"; import { quarterAt } from "./quarters.js"; import { ground, read, wijkAt } from "./wijken.js";
import { lang, locale, offerName, save, setLang, t, translate, words } from "./i18n.js";
import { brussels, dayName, readable, state, time } from "./hours.js";
import { cuisine } from "./cuisine.js";
import { traffic } from "./traffic.js";
import { things } from "./things.js";
import { Pigeon } from "./pigeon.js"; import { gloed } from "./gloed.js";
import { RAILS } from "./rails.js";
import { BOUNDS, chunks, farthest, inZone } from "./zone.js";

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 1279px)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const CITIES = [["Antwerp", 4.405, 51.2185], ["Mechelen", 4.479, 51.028], ["Brussels", 4.3545, 50.846], ["Ghent", 3.7225, 51.05]];

// ---------- language and light or dark ----------
let theme = document.documentElement.dataset.theme === "light" ? "light" : "dark", air = sky();
const label = (k) => offerName(k, LABEL[k]);
translate();

// ---------- title screen ----------
const boot = $("#boot");
const seen = () => { try { return sessionStorage.getItem("la-seen"); } catch { return null; } };
// Everything loads behind the title screen: the lists, the map and the houses of the centre from close by. Whoever presses Enter before that is done goes in the moment it is.
const work = { lists: 0, map: 0, far: 0, near: 0 }, veil = $("#veil"); let warming = true, hurry = false, slept = 0;
const done = (k, v = 1) => { work[k] = Math.max(work[k], v); const all = (work.lists + work.map * 2 + work.far * 2 + work.near * 3) / 8; for (const i of document.querySelectorAll(".bar i")) i.style.transform = `scaleX(${all})`; };
function open() { if (!warming) return; warming = false; if (soft) map.setPixelRatio(SHARP[level]); for (const k in work) done(k); boot.classList.add("ready"); $("#busy").dataset.t = "built"; $("#busy").textContent = t("built"); veil.classList.add("gone"); setTimeout(() => (veil.hidden = true), 320); slept = performance.now() + 2500; for (const ms of [250, 1500]) setTimeout(() => map.isStyleLoaded() && seenNow(), ms); if (hurry) enter(); }
function enter() {
  if (boot.classList.contains("leaving")) return;
  if (warming) { if (!hurry) { hurry = true; boot.classList.add("hurry"); setTimeout(open, 20000); } return; }
  try { sessionStorage.setItem("la-seen", "1"); } catch {}
  boot.classList.add("leaving"); streets.wake(); $("#app").inert = false; setTimeout(build, 350);
  setTimeout(() => { boot.hidden = true; back(); whereabouts(); }, calm.matches ? 0 : 900);
}
if (seen() || location.hash.startsWith("#place-")) { boot.hidden = true; veil.hidden = false; setTimeout(open, 20000); } else { setTimeout(open, 30000); $("#app").inert = true; $("#enter").focus(); }
$("#enter").onclick = enter;
/** Sjarel on the roof of the frituur talks as people do in Antwerp; that stays Antwerps in every language. */
const SAYS = ["Amai, mijne frak!", "'t Stad, en de rest is parking!", "Nen bak friet, asteblieft!", "Allez, komaan, binnen!", "Zever, gezever!", "Mè stoofvleessaus, hé!", "Oe is 't, maat?", "Salukes, tot seffens!"];
function speak(i = 0) { if (boot.hidden) return; const g = $("#says"), tx = g.querySelector("text"); tx.textContent = SAYS[i % SAYS.length]; const w = Math.max(70, tx.getComputedTextLength() / 2 + 22); g.querySelector("path").setAttribute("d", `M${-w - 56} -66H${w - 56}V0H14L-4 26L-12 0H${-w - 56}z`); g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop"); setTimeout(speak, 3600, i + 1); }
document.fonts.ready.then(() => speak());

// ---------- data and state ----------
let places = [], byId = new Map(), on = new Set(), current = null;
const shown = () => places.filter((p) => !on.size || p.cats.some((c) => on.has(c)));
const offer = (p) => offerOf(p, p.cats.find((c) => on.has(c)) || (p.tags?.faith ? "worship" : p.cats[0]));
const LEGEND = { monument: "statue", shop: "bag", thrift: "hanger", market: "stall" };
const catIcon = (c) => LEGEND[c] || offerOf({ name: "", cats: [c] });
const svgIcon = (k) => { const s = el("span", { className: "blip" }); s.innerHTML = `<svg viewBox="-3 -3 38 38" aria-hidden="true">${ICON[k]}</svg>`; return s; };

// ---------- 3D: the camera leans over as you zoom in, and stands straight again on the way out ----------
const LEAN = [14.4, 16]; let solid = 1; try { if (localStorage.getItem("la-flat")) solid = 0; } catch {}
let turned = 0, aim = 0; // turned by hand, in steps of 45 degrees
function lean({ zoom }) { const k = solid * Math.max(0, Math.min(1, (zoom - LEAN[0]) / (LEAN[1] - LEAN[0]))); return { pitch: 52 * k, bearing: -18 * k + turned }; }

// the houses stand in tiles of their own; a square without houses is simply empty
let squares = null, stamp = ""; for (const kind of ["houses", "marks"]) maplibre.addProtocol(kind, async ({ url }, stop) => { squares ||= fetch("/houses/index.json").then((r) => r.json()).then((d) => { stamp = d.v || ""; return new Set(d.tiles); }); const k = url.split("://")[1]; if (!(await squares).has(k)) return { data: new ArrayBuffer(0) }; const r = await fetch(`/houses/${k}.pbf?v=${stamp}`, { signal: stop.signal }); if (!r.ok) throw new Error(`houses ${r.status}`); return { data: await r.arrayBuffer() }; });
/** Without a graphics card (switched off in the browser, or none) the processor draws every dot: then the light way from the first picture, and a title screen that stands still where it is heavy. */
const soft = (() => { try { const g = document.createElement("canvas").getContext("webgl2"), e = g.getExtension("WEBGL_debug_renderer_info"), n = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension("WEBGL_lose_context")?.loseContext(); return /basic render|swiftshader|llvmpipe|software/i.test(n); } catch { return false; } })();
document.documentElement.classList.toggle("soft", soft);
let weak = soft || ((navigator.hardwareConcurrency || 8) <= 4 && phone.matches), level = soft ? 4 : weak ? 2 : 0; const SHARP = [2, 1.5, 1.25, 1, soft ? 0.6 : 0.75]; const side = () => innerWidth * 0.2 + 10; // the panel takes a fifth of the screen
const START = [4.4212, 51.2185]; // Koningin Astridplein, unless you say where you are
const map = new maplibre.Map({ pixelRatio: soft ? 0.2 : Math.min(devicePixelRatio || 1, SHARP[level]), /* nobody sees the first pictures: tiny ones will do */ container: "map", style: style(false, theme, lang, air), center: START, zoom: 16.2, minZoom: farthest(innerWidth, innerHeight), maxBounds: BOUNDS, maxPitch: 60, pitchWithRotate: false, touchPitch: false, dragRotate: false, transformCameraUpdate: lean, attributionControl: false, fadeDuration: 0, maxTileCacheSize: phone.matches ? 40 : 160, maxTileCacheZoomLevels: 8, cancelPendingTileRequestsWhileZooming: false, zoomLevelsToOverscale: undefined }); // what was once built stays in memory
map.touchZoomRotate.disableRotation();
if (!phone.matches) map.setPadding({ left: side() });
map.addControl(new maplibre.AttributionControl({ compact: false }));
map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

map.setMissingStyleImageResolver(async (id) => { const p = pattern(id); if (p && !map.hasImage(id)) map.addImage(id, p, { pixelRatio: ratio(id) }); });
const pigeon = new Pigeon(maplibre, map);

// the land outside the cities does not exist: squares go missing until nothing is left
/** One colour per subject: the dots on the map and the line under the drawings in the legend. */
const INKS = { eat: "#f2b134", snack: "#f2b134", drink: "#9a7bc0", culture: "#3b8fa0", see: "#d9482b", faith: "#2f6a55", fashion: "#f0a08f", grocery: "#9c6238", home: "#9c6238", nature: "#3f8a4c", sport: "#5f9e62", move: "#f6ead2", care: "#d9482b", service: "#9fb0c6" };
const VOID = ["get", "void"];
function addChunks(m, before) {
  m.addSource("chunks", { type: "geojson", data: chunks(), tolerance: 0, buffer: 0 });
  m.addLayer({ id: "chunks", type: "fill", source: "chunks", paint: { "fill-color": dynamic(theme, air).chunks["fill-color"], "fill-opacity": VOID, "fill-opacity-transition": { duration: 0 }, "fill-antialias": false } }, before);
}
/** The land is laid square by square from Antwerp outwards, on the same beat as everything else. */
async function build() {
  if (calm.matches || !map.getLayer("chunks")) return;
  const start = performance.now(); let n = 0;
  for (let now = start; now - start < 900; now = await new Promise(requestAnimationFrame)) if (n++ % (phone.matches ? 3 : 2) === 0) map.setPaintProperty("chunks", "fill-opacity", ["case", ["<", ["get", "r"], ((now - start) / 900) ** 1.5 * 10], VOID, 1]);
  map.setPaintProperty("chunks", "fill-opacity", VOID);
}
const upright = (yes) => { if (!map.getLayer("wall")) return; for (const l of SOLID) map.setLayoutProperty(l, "visibility", yes ? "visible" : "none"); for (const l of ["house-ink", "roof"]) map.setLayerZoomRange(l, 14.3, yes ? RISE[0] + 0.2 : 24); };
const tilt = $("#tilt"), tiltState = (yes) => { tilt.setAttribute("aria-pressed", yes); tilt.title = t(yes ? "tiltOn" : "tiltOff"); };
tiltState(!!solid); map.on("load", () => upright(!!solid));
tilt.onclick = async () => {
  const to = tilt.getAttribute("aria-pressed") === "true" ? 0 : 1; tiltState(!!to); try { to ? localStorage.removeItem("la-flat") : localStorage.setItem("la-flat", "1"); } catch {}
  if (to) upright(true);
  const start = performance.now(), long = calm.matches ? 1 : 450, was = solid;
  for (let k = 0; k < 1; ) { await new Promise(requestAnimationFrame); k = Math.min(1, (performance.now() - start) / long); solid = was + (to - was) * k * k * (3 - 2 * k); map.jumpTo({ zoom: map.getZoom() }); if (tilt.getAttribute("aria-pressed") !== String(!!to)) return; }
  if (!to) upright(false);
};

function drawBlip(k) {
  return new Promise((done, fail) => {
    const img = new Image(76, 76); img.onload = () => done(img); img.onerror = fail;
    // the whole sticker is printed twice: an ink shadow a touch off register, then the drawing
    img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="-3.5 -3.5 40 40"><g transform="translate(1.1 1.5)" style="filter:brightness(0)" opacity=".75">${ICON[k]}</g>${ICON[k]}</svg>`);
  });
}
// the icon stands below a statue and in front of a landmark, never over it (Julie). towards the camera, whichever way it is turned
const SHOW = new Set(["monument", "castle", "worship", "museum", "townhall", "fort", "theatre", "statue", "memorial", "fountain", "train"]);
function signAt(p) {
  const b = ((aim - 18) * Math.PI) / 180, FRONT = [-Math.sin(b), -Math.cos(b)];
  const at = houses.at[spot(p)]; if (!at || !p.cats.some((c) => SHOW.has(c))) return [[p.lng, p.lat], 0]; const r = at[3]; if (!r?.length) return [at[2] ? [at[0], at[1]] : [p.lng, p.lat], at[2] ? 1 : 0];
  const kx = 111320 * Math.cos((p.lat * Math.PI) / 180); let far = 0; for (let i = r[0]; i < r[1]; i++) { const f = houses.pieces[i][2]; for (let j = 0; j < f.length; j += 2) far = Math.max(far, (f[j] - p.lng) * kx * FRONT[0] + (f[j + 1] - p.lat) * 111320 * FRONT[1]); }
  far = Math.min(far, 90) + 3; return [[p.lng + (FRONT[0] * far) / kx, p.lat + (FRONT[1] * far) / 111320], 1];
}
const geo = () => ({ type: "FeatureCollection", features: shown().map((p) => [p, ...signAt(p)]).map(([p, at, free]) => ({ type: "Feature", id: p.id, geometry: { type: "Point", coordinates: at }, properties: { id: p.id, free, g: CAT[p.cats[0]].group, icon: offer(p), rank: p.links || 0, dim: p.status === "open" ? 1 : 0.45 } })) });
// ---------- trains: a dotted line between the cities, and one train on each that goes up and down ----------
function addRails(m, small) {
  m.addSource("rails", { type: "geojson", data: { type: "MultiLineString", coordinates: RAILS.map((r) => r.line) } });
  const line = (id, color, width, extra) => m.addLayer({ id, type: "line", source: "rails", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width, ...extra } });
  line("rail-path-ink", "#101d31", small ? 4 : 9, { "line-opacity": 0.85 }); line("rail-path", "#f6ead2", small ? 1.8 : 4, { "line-dasharray": [0, 2.3] });
}
const trains = [];
function addTrains() {
  for (const r of RAILS) {
    const at = [0]; r.line.forEach((p, i) => { if (i) at.push(at[i - 1] + Math.hypot((p[0] - r.line[i - 1][0]) * 70, (p[1] - r.line[i - 1][1]) * 111.2)); });
    const node = el("div", { className: "train" }); node.append(svgIcon("train")); node.setAttribute("aria-hidden", "true");
    const t = { ...r, at, km: at.at(-1), pos: at.at(-1) * (0.2 + trains.length * 0.17), dir: 1, hold: 0 };
    t.marker = new maplibre.Marker({ element: node, anchor: "center" }); place(t); t.marker.addTo(map); node.removeAttribute("role"); node.removeAttribute("aria-label"); node.removeAttribute("tabindex"); trains.push(t);
  }
  if (!calm.matches) requestAnimationFrame(function go(now) { const s = Math.min(0.1, (now - (go.at || now)) / 1000); go.at = now; if (!calm.matches) for (const t of trains) run(t, s); requestAnimationFrame(go); });
}
function place(t) { let i = 1; while (i < t.at.length - 1 && t.at[i] < t.pos) i++; const k = (t.pos - t.at[i - 1]) / (t.at[i] - t.at[i - 1] || 1), [p, q] = [t.line[i - 1], t.line[i]]; t.marker.setLngLat([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
function run(t, s) {
  if (t.hold > 0) return void (t.hold -= s);
  // about 30 pixels a second at every zoom, but never slower than the eye can follow from far away
  t.pos += t.dir * 30 * s * (156543 * Math.cos(0.89) / 2 ** (map.getZoom() + 1)) / 1000;
  if (t.pos >= t.km || t.pos <= 0) { t.pos = Math.max(0, Math.min(t.km, t.pos)); t.dir *= -1; t.hold = 3; }
  place(t);
}
const shapes = things(map, { from: RISE[0], light: () => weak, phone: () => phone.matches || level > 0, shade: () => (theme === "light" ? 1 : 0.84) * (1 - 0.42 * air.night) });
const glow = gloed(map, { from: 14.4 });
/** White around the picked thing: its building, else its statue, else a ring on the ground. */
const mark = (p) => { const r = p && houses.at[spot(p)]?.[3], l = r?.length ? houses.pieces.slice(r[0], r[1]) : null; glow.set(l); shapes.choose(l ? null : p); if (map.getSource("chosen")) map.getSource("chosen").setData({ type: "FeatureCollection", features: p && !l ? [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [p.lng, p.lat] } }] : [] }); };
const streets = traffic(map, { quiet: () => warming, away: () => !warming && !boot.hidden && !boot.classList.contains("leaving"), solid: () => shapes.solids(), from: 15.1, calm: () => calm.matches, weak: () => weak, phone: () => phone.matches || level > 0, shade: () => (theme === "light" ? 1 : 0.84) * (1 - 0.42 * air.night), spots: (b) => places.filter((p) => b.contains([p.lng, p.lat])) });
// a device that cannot keep up gets fewer trees and no cars, by itself
// at least 30 pictures a second on every device (Julie): whoever falls below gives up detail, step by step: 1 a smaller crowd and sharpness, 2 no small things and parked cars, 3 and 4 a coarser picture
let last = 0, sum = 0, n = 0, stood = ""; const ease = () => { level++; weak = level > 1; map.setPixelRatio(Math.min(devicePixelRatio || 1, SHARP[level])); shapes.refill(); streets.wake(); slept = performance.now() + 2500; sum = n = 0; };
map.on("render", () => { const now = performance.now(), d = now - last, at = map.getCenter().lng + map.getZoom() * 7 + map.getBearing() * 1e3, still = at === stood; last = now; stood = at; if (still && d < 60) return; /* only what moves can stutter */ if (level > 3 || warming || document.hidden || now < slept || d > 700 || map.getZoom() < RISE[0]) { sum = n = 0; return; } sum += d; if (++n < 30 && sum < 1500) return; if (sum / n > 30) ease(); sum = n = 0; });
window.losAntwerpos = () => ({ things: shapes.count(), statues: shapes.statues(), traffic: streets.count(), who: streets.who(), lands: streets.lands(), some: streets.some(), lives: streets.lives(), clips: streets.clips(), picked: glow.count(), zebras: streets.zebras(), astray: streets.astray(), boats: streets.boats(), gold: Object.keys(houses.at).length, bird: pigeon.high, birdSize: +pigeon.scale || 0,  sky: air, center: map.getCenter().toArray().map((v) => +v.toFixed(6)), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), level, walls: map.getLayer("wall") ? map.getLayoutProperty("wall", "visibility") !== "none" : false }); // read by the tests
/** The map starts close by, behind the title: the houses, the models and the programs of the graphics card are ready before anyone sees them. */
async function warm() {
  done("map"); const until = async (k) => { for (let i = 0; i < 90 && warming; i++) { await wait(80); done(k, Math.min(0.9, i / 40)); if (i > 2 && map.areTilesLoaded()) break; } done(k); };
  await until("far"); if (warming) { await until("near"); await wait(200); }
  await Promise.all([lists, golden]); for (let i = 0; i < 40 && warming && !(map.isSourceLoaded("places") && map.isSourceLoaded("tagged")); i++) await wait(80);
  for (let i = 0; i < 60 && warming && places.length && !map.queryRenderedFeatures({ layers: ["blips", "dots", "heap"] }).length; i++) { map.triggerRepaint(); await wait(80); } await wait(150); open(); // only when the icons are really there
}
let ready = false;
map.on("load", async () => {
  const all = Object.keys(ICON); for (let i = 0; i < all.length; i += 10) { await Promise.all(all.slice(i, i + 10).map(async (k) => map.addImage(k, await drawBlip(k), { pixelRatio: 2 }))); await new Promise((r) => setTimeout(r)); } // a few at a time, so a phone stays responsive
  addChunks(map); addRails(map); addTrains();
  map.addSource("places", { type: "geojson", data: geo(), cluster: true, clusterRadius: 34, clusterMaxZoom: 12 });
  map.addLayer({ id: "heap", type: "circle", source: "places", filter: ["has", "point_count"], paint: { "circle-color": "#d9482b", "circle-stroke-color": "#101d31", "circle-stroke-width": 2.5, "circle-radius": ["step", ["get", "point_count"], 13, 20, 17, 100, 23] } });
  map.addLayer({ id: "heap-n", type: "symbol", source: "places", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true }, paint: { "text-color": "#fff" } });
  map.addLayer({ id: "dots", type: "circle", source: "places", filter: ["!", ["has", "point_count"]], maxzoom: 15, paint: { "circle-color": ["match", ["get", "g"], ...Object.entries(INKS).flat(), "#f2b134"], "circle-stroke-color": "#101d31", "circle-stroke-width": 1, "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 2, 14.5, 4] } });
  map.addLayer({ id: "blips", type: "symbol", source: "places", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["get", "icon"], "icon-allow-overlap": ["step", ["zoom"], false, 14.5, true], "icon-anchor": ["case", ["==", ["get", "free"], 1], "top", "center"], "icon-padding": 0, "symbol-sort-key": ["-", 0, ["get", "rank"]], "icon-size": ["interpolate", ["linear"], ["zoom"], 9, ["case", [">", ["get", "rank"], 25], 0.85, 0.62], 15, ["case", [">", ["get", "rank"], 25], 1.3, 0.92], 18, ["case", [">", ["get", "rank"], 25], 1.6, 1.25]] }, paint: { "icon-opacity": ["get", "dim"] } });
  map.addLayer(shapes, "street-name"); map.addLayer(streets, "street-name"); map.addLayer(glow, "street-name"); map.addSource("chosen", { type: "geojson", data: { type: "FeatureCollection", features: [] } }); map.addLayer({ id: "chosen", type: "circle", source: "chosen", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 12, 17, 30], "circle-color": "#ffffff", "circle-opacity": 0.28, "circle-stroke-color": "#ffffff", "circle-stroke-width": 3, "circle-pitch-alignment": "map" } }, "blips"); ready = true; if (current) mark(current); warm(); gold(); areaName(); seenNow(); if (boot.hidden) build();
  for (const l of ["blips", "dots", "heap"]) { map.on("mouseenter", l, () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", l, () => (map.getCanvas().style.cursor = "")); }
  map.on("click", (e) => { const box = [[e.point.x - 4, e.point.y - 4], [e.point.x + 4, e.point.y + 4]], f = map.queryRenderedFeatures(e.point, { layers: ["blips"] })[0] || map.queryRenderedFeatures(box, { layers: ["dots"] })[0]; if (f) select(f.properties.id, { move: false }); });
  map.on("click", "heap", async (e) => { const f = e.features[0]; const z = await map.getSource("places").getClusterExpansionZoom(f.properties.cluster_id); hop(f.geometry.coordinates, Math.min(z + 0.3, 16)); });
});
// houses that hold a place are gold (site/tagged.json, made by scripts/build-tagged.mjs); with a filter on, only those that fit it
let houses = { pieces: [], at: {} }; const spot = (p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
const gold = () => {
  const use = new Set(); for (const p of shown()) if (p.status === "open") { const r = houses.at[spot(p)]?.[3]; if (r?.length) for (let i = r[0]; i < r[1]; i++) use.add(i); }
  map.getSource("tagged").setData({ type: "FeatureCollection", features: [...use].map((i) => { const [h, low, flat, v = 0] = houses.pieces[i], ring = []; for (let j = 0; j < flat.length; j += 2) ring.push([flat[j], flat[j + 1]]); return { type: "Feature", properties: { h: h + 0.2, low, v }, geometry: { type: "Polygon", coordinates: [ring] } }; }) });
};
/** The highest point of the building of this place: [lng, lat, metres]. */
const perch = (p) => houses.at[spot(p)] || [p.lng, p.lat, 0];
// the official neighbourhoods: floors, names and who walks there
fetch("/wijken.json").then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { read(d); const lay = () => { map.getSource("wijken").setData(ground()); changed = true; streets.wake(); }; if (map.getSource("wijken")) lay(); else map.once("load", lay); }).catch(() => {});
const golden = fetch("/tagged.json").then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { houses = d; redraw(); if (current) { sit(current); mark(current); } }).catch(() => {}); // without it the map still works, only all in blue
/** After a turn only the icons in front of big buildings move; all the rest stays as it is, so nothing stutters. */
const faceAbout = () => { if (ready) map.getSource("places").updateData({ update: shown().filter((p) => houses.at[spot(p)]?.[3]?.length && p.cats.some((c) => SHOW.has(c))).map((p) => ({ id: p.id, newGeometry: { type: "Point", coordinates: signAt(p)[0] } })) }); };
const redraw = () => { if (ready) { map.getSource("places").setData(geo()); gold(); } };

// ---------- the wheel: a goal to glide to, instead of a jump per notch (Julie: scrolling must feel smooth) ----------
let goal = null, hold = null, cursor = null, wheel = 0, before = 0;
const stopWheel = () => { cancelAnimationFrame(wheel); wheel = 0; goal = null; };
map.scrollZoom.disable();
map.getCanvasContainer().addEventListener("wheel", (e) => {
  e.preventDefault(); const r = map.getCanvas().getBoundingClientRect(), d = -e.deltaY * (e.deltaMode === 1 ? 33 : 1);
  goal = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), (goal ?? map.getZoom()) + d / (e.ctrlKey ? 110 : 360)));
  const at = [e.clientX - r.left, e.clientY - r.top]; if (!cursor || !wheel || Math.hypot(at[0] - cursor[0], at[1] - cursor[1]) > 3) { cursor = at; hold = map.unproject(at); }
  if (!wheel) { before = performance.now(); wheel = requestAnimationFrame(glide); }
}, { passive: false });
function glide(now) {
  const z = map.getZoom(), left = goal - z, end = calm.matches || Math.abs(left) < 0.003, dt = Math.min(50, Math.max(4, now - before)); before = now;
  map.jumpTo({ zoom: end ? goal : z + left * (1 - Math.exp(-dt / 80)) });
  const q = map.project(hold), c = map.project(map.getCenter()); map.jumpTo({ center: map.unproject([c.x + q.x - cursor[0], c.y + q.y - cursor[1]]) }); // what is under the cursor stays there
  if (end) return stopWheel(); wheel = requestAnimationFrame(glide);
}
map.getContainer().addEventListener("pointerdown", stopWheel, true);

// ---------- turning: 45 degrees at a time, left or right, as often as you like (Julie) ----------
let spin = 0;
const travelling = () => document.body.classList.contains("travelling");
function turn(way) {
  if (travelling()) return;
  stopWheel(); cancelAnimationFrame(spin); aim += 45 * way; const from = turned, start = performance.now(), to = aim;
  const step = (now) => { const k = calm.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 520)); turned = from + (to - from) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); map.jumpTo({ bearing: turned }); if (k < 1) spin = requestAnimationFrame(step); else { aim = turned = ((to + 180) % 360 + 360) % 360 - 180; map.jumpTo({ bearing: turned }); requestAnimationFrame(faceAbout); } };
  spin = requestAnimationFrame(step);
}
for (const [id, way] of [["left", -1], ["right", 1]]) $(`#turn-${id}`).onclick = () => turn(way);
/** Q and E turn, W A S D walk over the map for as long as they are held (Julie); by the place of the key, so the same block works on azerty, at the same pace on every screen. */
const WALK = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] }, held = new Set(); let walking = 0, pace = [0, 0], beat = 0;
const typing = (e) => e.ctrlKey || e.metaKey || e.altKey || !boot.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
function walk(now) {
  const dt = Math.min(0.05, (now - beat) / 1000); beat = now; let x = 0, y = 0; for (const k of held) { x += WALK[k][0]; y += WALK[k][1]; } const l = Math.hypot(x, y) || 1, soft = calm.matches ? 1 : 1 - Math.exp(-dt / 0.09);
  pace = [pace[0] + ((x / l) * 620 - pace[0]) * soft, pace[1] + ((y / l) * 620 - pace[1]) * soft]; if (!held.size && Math.hypot(...pace) < 12) { walking = 0; pace = [0, 0]; return; }
  map.panBy([pace[0] * dt, pace[1] * dt], { duration: 0 }); if (wheel) hold = map.unproject(cursor); walking = requestAnimationFrame(walk);
}
addEventListener("keydown", (e) => { const k = e.code; if (typing(e) || travelling()) return; if (k === "KeyQ" || k === "KeyE") { if (!e.repeat) turn(k === "KeyQ" ? -1 : 1); } else if (WALK[k]) { held.add(k); if (!walking) { stopWheel(); beat = performance.now(); walking = requestAnimationFrame(walk); } } });
addEventListener("keyup", (e) => held.delete(e.code)); addEventListener("blur", () => held.clear());

// ---------- camera: cuts and holds, no long glides ----------
let trip = 0;
// always all four sides: the map keeps any side that is left out
const pad = () => (innerWidth < 761 ? { top: current ? 90 : 0, left: 0, right: 0, bottom: current ? $("#ticket").offsetHeight + 12 : 0 } : { top: current ? 90 : 0, bottom: 0, left: phone.matches ? 0 : side(), right: current ? 306 : 0 });
addEventListener("resize", () => { map.setMinZoom(farthest(innerWidth, innerHeight)); clearTimeout(pad.t); pad.t = setTimeout(() => { map.easeTo({ padding: pad(), duration: 0, ...(current && map.getBounds().contains([current.lng, current.lat]) ? { center: [current.lng, current.lat] } : {}) }); seenNow(); }, 150); });
const hop = (center, zoom) => (stopWheel(), map.easeTo({ center, zoom, padding: pad(), duration: calm.matches ? 0 : 420 }));
async function travel(name, center, zoom) {
  const me = ++trip; stopWheel(); held.clear();
  if (calm.matches) return map.jumpTo({ center, zoom, padding: pad() });
  document.body.classList.add("travelling"); $("#travel-name").textContent = name;
  const end = Math.min(1900, 900 + 12 * Math.hypot((center[0] - map.getCenter().lng) * 70, (center[1] - map.getCenter().lat) * 111));
  map.flyTo({ center, zoom, padding: pad(), duration: end, essential: true }); await wait(end + 60); if (me !== trip) return;
  document.body.classList.remove("travelling");
}

// ---------- the name of the area, stamped in the corner ----------
let area = "";
function areaName() {
  if (!ready) return;
  const c = map.project(map.getCenter()); let best = null;
  const near = (layers, max) => { for (const f of map.querySourceFeatures("osm", { sourceLayer: "place", filter: ["in", ["get", "class"], ["literal", layers]] })) { const [lng, lat] = f.geometry.coordinates; if (!inZone({ lng, lat })) continue; const q = map.project(f.geometry.coordinates), d = Math.hypot(q.x - c.x, q.y - c.y); if (d < max && (!best || d < best.d)) best = { d, n: f.properties[`name:${lang}`] || f.properties["name:nl"] || f.properties.name }; } };
  const here = map.getCenter(), q = map.getZoom() > 14 && quarterAt([here.lng, here.lat]), w = map.getZoom() > 13 && wijkAt([here.lng, here.lat]); if (q) best = { n: q[lang] || q.nl }; else if (w) best = { n: (lang === "fr" && w.f) || w.n };
  if (!best && map.getZoom() > 13.6) near(["suburb", "neighbourhood"], 420);
  if (!best) near(["city", "town", "village"], 500);
  if (!best || best.n + (w?.n || "") + lang === area) return;
  area = best.n + (w?.n || "") + lang; const n = $("#area"); n.textContent = best.n;
  n.classList.remove("in"); void n.offsetWidth; n.classList.add("in");
}
// only when something changed: the traffic makes the map draw all the time, and "idle" follows every drawing
let changed = true, seenAt = 0; map.on("moveend", () => (changed = true)); map.on("sourcedata", (e) => { if (e.sourceId === "osm" || e.sourceId === "places") changed = true; });
let moved = 0; map.on("move", () => (moved = performance.now())); // the legend is counted when the map lies still, never while it moves
map.on("idle", () => { const now = performance.now(); if (now - moved < 250) { clearTimeout(seenNow.t); seenNow.t = setTimeout(() => map.triggerRepaint(), 260); return; } if (!changed && now - seenAt < 4000) return; changed = false; seenAt = now; areaName(); seenNow(); });

// ---------- legend and search ----------
/** The legend holds only what is drawn on the map right now, so it grows and shrinks with the zoom (Julie). While a filter is on it keeps still. Each cell: the drawing and how many are in view. */
let inView = {}, total = 0; const short = (n) => (n > 999 ? `${Math.floor(n / 1000)}k` : String(n));
function seenNow() {
  if (!ready) return;
  const c = map.getCanvas(), from = phone.matches ? 0 : side(), see = (layer) => map.queryRenderedFeatures([[from, 0], [c.clientWidth, c.clientHeight]], { layers: [layer] }), ids = new Set(see("blips").map((f) => f.properties.id)), all = new Set([...ids, ...see("dots").map((f) => f.properties.id)]);
  const now = new Set([...ids].flatMap((id) => byId.get(id)?.cats || [])); inView = {}; for (const id of all) for (const k of byId.get(id)?.cats || []) inView[k] = (inView[k] || 0) + 1;
  total = all.size + [...new Map(see("heap").map((f) => [f.properties.cluster_id, f.properties.point_count])).values()].reduce((a, b) => a + b, 0);
  for (const b of document.querySelectorAll(".cat")) { const n = inView[b.dataset.cat] || 0; if (!on.size) b.parentNode.hidden = !now.has(b.dataset.cat); b.lastChild.textContent = short(n); b.setAttribute("aria-label", `${t(b.dataset.cat)}, ${t("inView", n)}`); }
  say(); fit();
}
/** One line says what you point at; otherwise how many places are in view. */
const say = (n = document.querySelector("#legend-box :is(.cat, .signs li):is(:hover, :focus-visible)")) => { const k = n?.dataset.cat; $("#in-view").textContent = k ? `${t(k)}: ${t("inView", inView[k] || 0)}` : n ? n.textContent.replace(/^9/, "") : t("inView", total); };
for (const e of ["pointerover", "focusin", "pointerleave", "focusout"]) $("#legend-box").addEventListener(e, () => requestAnimationFrame(() => say()));
/** Rows as high as the panel allows; when even low rows do not fit, the rarest kinds wait until you zoom in. */
function fit() {
  const panel = $("#panel"), box = $("#legend"); if (!panel.offsetParent && getComputedStyle(panel).display === "none") return;
  const cells = () => box.querySelectorAll("li:not([hidden])").length, sheet = innerWidth < 761, rows = () => Math.ceil(cells() / 6), low = phone.matches ? 30 : 22;
  box.style.setProperty("--row", "1px"); const room = sheet ? innerHeight * 0.4 - $("#panel footer").offsetHeight - ($("#legend-box").offsetHeight - box.offsetHeight) - 4 : (phone.matches ? panel.clientHeight : panel.parentElement.clientHeight - panel.offsetTop - 8) - ($("#panel footer").offsetTop + $("#panel footer").offsetHeight - box.offsetHeight) - 24;
  const rare = [...box.querySelectorAll("li:not([hidden]) .cat:not([aria-pressed=true])")].sort((a, b) => a.dataset.n - b.dataset.n); while (!on.size && rows() * low > room && rare.length) rare.shift().parentNode.hidden = true;
  box.hidden = !cells(); box.style.setProperty("--row", `${Math.max(low, Math.min(phone.matches ? 44 : 34, Math.floor(room / Math.max(1, rows()))))}px`);
}
function buildLegend() {
  const count = {}; for (const p of places) for (const c of p.cats) count[c] = (count[c] || 0) + 1;
  $("#legend").replaceChildren(...Object.keys(GROUPS).map((g) => {
    const list = el("ul");
    for (const c of CATEGORIES.filter((x) => x.group === g && !x.quiet && count[x.id])) {
      const b = el("button", { type: "button", className: "cat" }, svgIcon(catIcon(c.id)), el("span", { className: "n" })); b.title = `${t(c.id)} (${t(`g_${g}`)})`; b.style.setProperty("--ink-of", INKS[g]);
      b.dataset.cat = c.id; b.dataset.n = count[c.id]; b.setAttribute("aria-pressed", on.has(c.id));
      b.onclick = () => { on.has(c.id) ? on.delete(c.id) : on.add(c.id); refresh(); };
      list.append(el("li", { hidden: true }, b));
    }
    return el("section", {}, el("h2", { className: "sr", textContent: t(`g_${g}`) }), list);
  }));
}
let drawn = "", folded = { key: "", of: new Map() };
/** Everything you can find a place by, folded once per language and filter: typing stays light. */
function textOf(p) {
  const key = lang + [...on].sort().join(); if (folded.key !== key) folded = { key, of: new Map() }; let s = folded.of.get(p);
  if (s === undefined) folded.of.set(p, (s = fold(`${p.name} ${p.tags?.name_en || ""} ${p.tags?.name_fr || ""} ${p.address} ${LABEL[offer(p)]} ${words(offer(p))} ${p.cats.map((c) => `${CAT[c].label} ${words(c)}`).join(" ")} ${facts(p).map((x) => `${x} ${words(x)}`).join(" ")}`))); return s;
}
function refresh(draw) {
  for (const b of document.querySelectorAll(".cat")) b.setAttribute("aria-pressed", on.has(b.dataset.cat));
  const q = fold($("#search").value.trim()), list = shown();
  const hits = q ? list.filter((p) => textOf(p).includes(q)) : on.size ? list : null;
  $("#all").hidden = !on.size; $("#panel").classList.toggle("filtered", !!on.size);
  $("#count").textContent = hits ? `${on.size && !q ? [...on].slice(0, 3).map((c) => t(c)).join(", ") + (on.size > 3 ? "…" : "") + ": " : ""}${t("count", hits.length)}` : "";
  // how many per city, on the button of the city itself
  const sum = CITIES.map(() => 0); for (const p of hits || places) { let b = 0, far = 1e9; CITIES.forEach(([, x, y], i) => { const d = Math.hypot((p.lng - x) * 0.63, p.lat - y); if (d < far) { far = d; b = i; } }); sum[b]++; } document.querySelectorAll("#cities small").forEach((n, i) => (n.textContent = sum[i].toLocaleString(locale())));
  $("#results").hidden = !hits; $("#legend-box").hidden = !!q;
  if (hits) {
    const c = map.getCenter(), rank = (p) => { const n = fold(p.name); return !q || n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3; }, near = (p) => (p.lng - c.lng) ** 2 * 0.4 + (p.lat - c.lat) ** 2;
    $("#results").replaceChildren(...[...hits].sort((a, b) => rank(a) - rank(b) || near(a) - near(b)).slice(0, 60).map((p) => { const b = el("button", { type: "button", className: "hit" }, svgIcon(offer(p)), el("span", {}, el("b", { textContent: nameOf(p) }), el("small", { textContent: `${label(offer(p))}, ${p.address || cityOf(p)}` }))); b.onclick = () => select(p.id, { move: true }); return el("li", {}, b); }), ...(hits.length > 60 ? [el("li", { className: "more", textContent: t("sixty") })] : hits.length ? [] : [el("li", { className: "more", textContent: t("none") })]));
  }
  const key = [...on].sort().join(); if (key !== drawn || draw === true) { drawn = key; redraw(); } seenNow(); // words in the search box change the list, not the map
}
const cityOf = (p) => { let best = ["", 1]; for (const [n, x, y] of CITIES) { const d = Math.hypot((p.lng - x) * 0.62, p.lat - y); if (d < best[1]) best = [n, d]; } return best[1] < 0.13 ? t(best[0]) : best[1] < 0.6 ? t("around", t(best[0])) : ""; };
$("#search").oninput = refresh;
$("#all").onclick = () => { on.clear(); refresh(); };
$("#panel").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const list = [...document.querySelectorAll("#panel button, #panel input")].filter((x) => x.offsetParent), i = list.indexOf(document.activeElement);
  const next = list[i + (e.key === "ArrowDown" ? 1 : -1)]; if (next) { e.preventDefault(); next.focus(); }
});
$("#cities").append(...CITIES.map(([name, x, y]) => { const b = el("button", { type: "button" }, el("span", { textContent: t(name) }), el("small")); b.firstChild.dataset.t = name; b.onclick = () => { closePanel(); close(); travel(t(name), [x, y], 13.2); }; return b; }));

// ---------- the ticket: one place ----------
const date = (t) => new Date(t).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" });
function select(id, { move }) {
  const p = byId.get(id); if (!p) return;
  current = p; closePanel();
  history.replaceState(null, "", `#place-${p.id}`);
  ticket(p);
  const box = $("#ticket"); box.hidden = false; box.classList.remove("in"); void box.offsetWidth; box.classList.add("in");
  sit(p); mark(p);
  if (move || phone.matches) { const inView = map.getBounds().contains([p.lng, p.lat]); if (inView || calm.matches) hop([p.lng, p.lat], Math.max(map.getZoom(), 16)); else travel(cityOf(p) || p.name, [p.lng, p.lat], 16); }
  else { const q = map.project([p.lng, p.lat]), r = box.getBoundingClientRect(); if (q.x > r.left - 50 && q.y < r.bottom + 40) map.panBy([q.x - r.left + 90, 0], { duration: calm.matches ? 0 : 350 }); } // never under its own ticket
  if (move) $("#t-close").focus({ preventScroll: true });
}
/** "Nu open, tot 18:00", above the hours themselves. Nothing when the hours are too unusual to be sure. */
function nowOpen(p) {
  const s = p.status === "open" && state(p.hours, brussels()); if (!s) return null;
  const when = s.at === undefined ? "" : t(s.open ? "until" : "from", `${s.later ? `${dayName(s.day, lang)} ` : ""}${time(s.at)}`);
  return el("span", { className: `now ${s.open ? "is-open" : "is-shut"}` }, el("b", { textContent: t(s.open ? "openNow" : "shutNow") }), when, s.holiday ? el("small", { textContent: t("holiday") }) : null);
}
const sit = (p) => { const [x, y, h, roofs] = perch(p); pigeon.go([x, y], h, !!h && !roofs?.length); };
/** The name in the language of the page, when OpenStreetMap has one. */
const nameOf = (p) => (lang !== "nl" && p.tags?.["name_" + lang]) || p.name;
function ticket(p) {
  const row = (k, v) => v && el("div", { className: "row" }, el("dt", { textContent: t(k) }), el("dd", {}, v));
  $("#t-icon").replaceChildren(svgIcon(offer(p))); $("#t-name").textContent = nameOf(p); $("#t-name").style.fontSize = Math.max(...nameOf(p).split(/[\s]/).map((w) => w.length)) > 15 ? "19px" : "";
  $("#t-cats").textContent = [...new Set([label(offer(p)), ...p.cats.filter((c) => c !== "worship" && c !== offer(p) && !(c === "restaurant" && p.cats.length > 1)).map((c) => t(c))])].slice(0, 3).join(" · ");
  const link = (href, text) => el("a", { href, textContent: text, target: "_blank", rel: "noopener" });
  const closed = p.status !== "open";
  $("#t-rows").replaceChildren(...[
    row("Status", closed ? t(p.status) : null), row(p.address ? "Address" : "City", p.address || cityOf(p)), row("Offers", [...new Set(facts(p).map((x) => cuisine(x, lang)).filter(Boolean))].join(", ")), row("Hours", p.hours && el("span", {}, nowOpen(p), ...readable(p.hours, lang).map((x) => el("span", { className: "line", textContent: x })))), row("Phone", p.tags?.phone && el("a", { href: `tel:${p.tags.phone.split(/[;,]/)[0].replace(/[^+\d]/g, "")}`, textContent: p.tags.phone.split(/[;,]/)[0] })),
    row("Website", p.website && link(p.website, new URL(p.website).hostname.replace(/^www\./, ""))), row("Source", p.osm && (p.osm.startsWith("overture/") ? link("https://docs.overturemaps.org/attribution/", "Overture Maps") : link(`https://www.openstreetmap.org/${p.osm}`, "OpenStreetMap"))),
  ].filter(Boolean));
  const s = $("#stamp"), ok = p.result === "confirmed";
  s.className = ok ? "ok" : "no"; s.replaceChildren(el("b", { textContent: t(ok ? "checked" : "unchecked") }), el("span", { textContent: p.checkedAt ? date(p.checkedAt) : t("never") }));
  $("#t-maps").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address || `${p.lat},${p.lng}`}`)}`;
}
function close() { if (!current) return; current = null; mark(null); $("#ticket").hidden = true; history.replaceState(null, "", location.pathname); }
const back = () => (phone.matches ? $("#menu") : map.getCanvas()).focus({ preventScroll: true });
$("#t-close").onclick = () => { close(); back(); };
$("#t-share").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = t("copied"); } catch { b.textContent = t("copyBar"); } setTimeout(() => (b.textContent = t("copy")), 1800); };
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!boot.hidden) enter(); else if (document.body.classList.contains("panel-open")) { closePanel(); back(); } else if (current) { close(); back(); } } });

const closePanel = () => { document.body.classList.remove("panel-open"); $("#menu").setAttribute("aria-expanded", "false"); };
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", document.body.classList.toggle("panel-open")) || fit();

// ---------- metro, tram and bus: one button ----------
const ride = $("#transit"), MODE = [["M", "#1f5fa8", "#fffaf0"], ["T", "#a63a2c", "#fffaf0"], ["B", "#f2b134", "#101d31"]]; let routes = null;
ride.onclick = async () => {
  const yes = ride.getAttribute("aria-pressed") !== "true"; ride.setAttribute("aria-pressed", yes); ride.title = ride.ariaLabel = t(yes ? "transitOff" : "transitOn");
  if (!routes && yes) { try { routes = await (await fetch("/transit.json")).json(); } catch { ride.setAttribute("aria-pressed", false); return; }
    for (const m of [2, 1, 0]) { map.addSource(`ride-${m}`, { type: "geojson", data: { type: "MultiLineString", coordinates: routes.lines[m] } }); for (const [id, c, w] of [["ink", "#101d31", 2], ["line", MODE[m][1], 0]]) map.addLayer({ id: `ride-${id}-${m}`, type: "line", source: `ride-${m}`, minzoom: m === 2 ? 11.5 : 9, layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": c, "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.2 + w, 16, (m === 2 ? 3 : 5) + w] } }, "blips"); }
    map.addSource("stops", { type: "geojson", data: { type: "FeatureCollection", features: routes.stops.map(([x, y, n, m, l]) => ({ type: "Feature", properties: { n, m, l, s: MODE[m][0] }, geometry: { type: "Point", coordinates: [x, y] } })) } });
    const by = (i) => ["match", ["get", "m"], 0, MODE[0][i], 1, MODE[1][i], MODE[2][i]], zoomed = ["any", ["<", ["get", "m"], 2], [">=", ["zoom"], 14]];
    map.addLayer({ id: "ride-stop", type: "circle", source: "stops", minzoom: 12, filter: zoomed, paint: { "circle-color": by(1), "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 4, 15, 9], "circle-stroke-color": "#101d31", "circle-stroke-width": 2 } });
    map.addLayer({ id: "ride-sign", type: "symbol", source: "stops", minzoom: 14, layout: { "text-field": ["get", "s"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-allow-overlap": true }, paint: { "text-color": by(2) } });
    map.on("click", "ride-stop", (e) => { const q = e.features[0].properties; new maplibre.Popup({ offset: 12, className: "stop" }).setLngLat(e.features[0].geometry.coordinates).setDOMContent(el("div", {}, el("b", { textContent: q.n }), el("span", { textContent: `${t("lines")}: ${q.l || "?"}` }))).addTo(map); });
  }
  for (const l of map.getStyle().layers) if (l.id.startsWith("ride-")) map.setLayoutProperty(l.id, "visibility", ride.getAttribute("aria-pressed") === "true" ? "visible" : "none");
};

// ---------- the two switches ----------
let lastCheck = null;
/** Everything that is not plain text in the page itself. */
function words3() {
  $("#checked").textContent = lastCheck ? `✓ ${date(lastCheck)}` : ""; $("#checked").title = lastCheck ? t("last", date(lastCheck)) : t("first"); map.getCanvas().setAttribute("aria-label", t("canvas")); $("#here").title = t("here"); $("#here").setAttribute("aria-label", t("here")); ride.title = ride.ariaLabel = t(ride.getAttribute("aria-pressed") === "true" ? "transitOff" : "transitOn"); tiltState(tilt.getAttribute("aria-pressed") === "true");
  for (const k of ["left", "right"]) { const b = $(`#turn-${k}`); b.title = b.ariaLabel = t(`turn_${k}`); }
  for (const [c, k] of [["in", "zoomIn"], ["out", "zoomOut"]]) { const b = $(`.maplibregl-ctrl-zoom-${c}`); if (b) b.title = b.ariaLabel = t(k); }
  for (const b of document.querySelectorAll(".theme")) b.title = b.ariaLabel = t(theme === "dark" ? "toLight" : "toDark");
}
for (const b of document.querySelectorAll("[data-lang]")) b.onclick = () => {
  setLang(b.dataset.lang); buildLegend(); refresh(); words3(); area = ""; areaName(); repaint();
  if (current) { const focus = document.activeElement; ticket(current); focus?.focus?.({ preventScroll: true }); }
};
for (const b of document.querySelectorAll(".theme")) b.onclick = () => { theme = theme === "dark" ? "light" : "dark"; save("la-theme", theme); if (theme === "light") document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme; words3(); repaint(); };
/** Gives every layer its colours and street names again, without loading the map anew. */
function repaint() {
  for (const [m, small] of [[map, false]]) {
    if (!m?.getLayer("chunks")) { m?.once("load", () => setTimeout(repaint)); continue; }
    for (const l of style(small, theme, lang, air).layers) { for (const [k, v] of Object.entries(l.paint || {})) m.setPaintProperty(l.id, k, v); if (l.layout?.["text-field"]) m.setLayoutProperty(l.id, "text-field", l.layout["text-field"]); }
    for (const [id, paint] of Object.entries(dynamic(theme, air))) for (const [k, v] of Object.entries(paint)) if (m.getLayer(id)) m.setPaintProperty(id, k, v);
  }
}

/** Once a minute: has the sun moved a step? */
const lookUp = () => { const now = sky(); if (now.night === air.night && now.glow === air.glow) return; air = now; repaint(); };
setInterval(lookUp, 60000); document.addEventListener("visibilitychange", () => document.hidden || lookUp());

async function load() {
  try {
    // the list is a fixed file (free to serve) and shows at once; what the admin changed since comes after it, and the map works without
    const later = fetch("/api/changes").then((x) => (x.ok ? x.json() : null)).catch(() => null), r = await fetch("/places.json"); if (!r.ok) throw 0;
    const d = await r.json(), take = () => { places = d.places.map((p) => ({ address: "", hours: "", website: "", status: "open", result: "confirmed", osm: "", tags: {}, links: 0, ...p })).filter(inZone); byId = new Map(places.map((p) => [p.id, p])); };
    take(); later.then((c) => { if (!c) return; const skip = new Set([...c.gone, ...c.places.map((p) => p.id)]); lastCheck = c.lastCheck || lastCheck; if (skip.size) { d.places = d.places.filter((p) => !skip.has(p.id)).concat(c.places); take(); buildLegend(); refresh(true); } words3(); });
    lastCheck = d.lastCheck; buildLegend(); refresh(true); words3();
    const id = Number(location.hash.match(/^#place-(\d+)$/)?.[1]); if (id) { const p = byId.get(id); if (p) { map.jumpTo({ center: [p.lng, p.lat], zoom: 16 }); select(id, { move: false }); } }
  } catch { $("#count").textContent = ""; $("#problem").hidden = false; }
}
$("#retry").onclick = () => { $("#problem").hidden = true; load(); };
// ---------- where you are: only after a yes, only on this device, and everything works without ----------
const told = (v) => { try { return v ? localStorage.setItem("la-here", v) : localStorage.getItem("la-here"); } catch { return null; } };
const tell = (k) => { const p = $("#said"); p.textContent = t(k); clearTimeout(tell.t); tell.t = setTimeout(() => (p.textContent = ""), 6000); };
let me = null;
function locate(quiet) {
  $("#ask").hidden = true; if (!navigator.geolocation) { if (!quiet) tell("hereNo"); return; }
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    const p = { lng: coords.longitude, lat: coords.latitude }; told("yes"); if (!inZone(p)) { $("#here").setAttribute("aria-pressed", false); if (!quiet) tell("hereOut"); return; }
    if (!me) { const dot = el("div", { id: "me" }); dot.setAttribute("aria-hidden", "true"); me = new maplibre.Marker({ element: dot }); } me.setLngLat([p.lng, p.lat]).addTo(map); $("#here").setAttribute("aria-pressed", true); hop([p.lng, p.lat], Math.max(16.2, map.getZoom()));
  }, () => { if (!quiet) tell("hereNo"); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
}
/** Once, after the title screen: may the map know? Who said yes before is found again without a question. */
function whereabouts() { if (told() === "yes") locate(true); else if (!told() && navigator.geolocation) $("#ask").hidden = false; }
$("#here").onclick = () => locate(false); $("#ask-yes").onclick = () => { locate(false); back(); }; $("#ask-no").onclick = () => { told("no"); $("#ask").hidden = true; back(); };
const lists = load().then(() => done("lists"));
