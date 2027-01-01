import * as maplibre from "/vendor/maplibre-gl.mjs";
import { CAT, CATEGORIES, GROUPS } from "./categories.js";
import { ICON, LABEL, facts, offerOf } from "./offers.js";
import { DYNAMIC, RISE, SOLID, pattern, style } from "./mapstyle.js";
import { lang, locale, offerName, save, setLang, t, translate, words } from "./i18n.js";
import { brussels, dayName, readable, state, time } from "./hours.js";
import { things } from "./things.js";
import { Pigeon } from "./pigeon.js";
import { RAILS } from "./rails.js";
import { BOUNDS, chunks, inZone } from "./zone.js";

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 760px)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const CITIES = [["Antwerp", 4.405, 51.2185], ["Mechelen", 4.479, 51.028], ["Brussels", 4.3545, 50.846], ["Ghent", 3.7225, 51.05]];

// ---------- language and light or dark ----------
let theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
const label = (k) => offerName(k, LABEL[k]);
translate();

// ---------- title screen ----------
const boot = $("#boot");
const seen = () => { try { return sessionStorage.getItem("la-seen"); } catch { return null; } };
function enter() {
  if (boot.classList.contains("leaving")) return;
  try { sessionStorage.setItem("la-seen", "1"); } catch {}
  boot.classList.add("leaving"); $("#app").inert = false; setTimeout(build, 350);
  setTimeout(() => { boot.hidden = true; $("#search").focus({ preventScroll: true }); }, calm.matches ? 0 : 900);
}
if (seen() || location.hash.startsWith("#place-")) { boot.hidden = true; } else { $("#app").inert = true; $("#enter").focus(); }
$("#enter").onclick = enter;

// ---------- data and state ----------
let places = [], byId = new Map(), on = new Set(), current = null;
const shown = () => places.filter((p) => !on.size || p.cats.some((c) => on.has(c)));
const offer = (p) => offerOf(p, p.cats.find((c) => on.has(c)) || (p.tags?.faith ? "worship" : p.cats[0]));
const LEGEND = { monument: "statue", shop: "bag", thrift: "hanger", market: "stall" };
const catIcon = (c) => LEGEND[c] || offerOf({ name: "", cats: [c] });
const svgIcon = (k) => { const s = el("span", { className: "blip" }); s.innerHTML = `<svg viewBox="-3 -3 38 38" aria-hidden="true">${ICON[k]}</svg>`; return s; };

// ---------- 3D: the camera leans over as you zoom in, and stands straight again on the way out ----------
const LEAN = [14.4, 16]; let solid = 1; try { if (localStorage.getItem("la-flat")) solid = 0; } catch {}
function lean({ zoom }) { const k = solid * Math.max(0, Math.min(1, (zoom - LEAN[0]) / (LEAN[1] - LEAN[0]))); return { pitch: 52 * k, bearing: -18 * k }; }

// the houses stand in tiles of their own; a square without houses is simply empty
let squares = null; maplibre.addProtocol("houses", async ({ url }, stop) => { squares ||= fetch("/houses/index.json").then((r) => r.json()).then((d) => new Set(d.tiles)); const k = url.slice(9); if (!(await squares).has(k)) return { data: new ArrayBuffer(0) }; const r = await fetch(`/houses/${k}.pbf`, { signal: stop.signal }); if (!r.ok) throw new Error(`houses ${r.status}`); return { data: await r.arrayBuffer() }; });
let weak = (navigator.hardwareConcurrency || 8) <= 4 && phone.matches; const SIDE = 496;
const map = new maplibre.Map({ pixelRatio: Math.min(devicePixelRatio || 1, weak ? 1.25 : 2), container: "map", style: style(false, theme, lang), center: [CITIES[0][1], CITIES[0][2]], zoom: 13.2, minZoom: 8, maxBounds: BOUNDS, maxPitch: 60, pitchWithRotate: false, touchPitch: false, dragRotate: false, transformCameraUpdate: lean, attributionControl: false, fadeDuration: 0 });
map.touchZoomRotate.disableRotation();
if (!phone.matches) map.setPadding({ left: SIDE });
map.addControl(new maplibre.AttributionControl({ compact: false }));
map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

map.setMissingStyleImageResolver(async (id) => { const p = pattern(id); if (p && !map.hasImage(id)) map.addImage(id, p, { pixelRatio: 2 }); });
const pigeon = new Pigeon(maplibre, map);

// the land outside the cities does not exist: squares go missing until nothing is left
const VOID = ["get", "void"];
function addChunks(m, before) {
  m.addSource("chunks", { type: "geojson", data: chunks(), tolerance: 0, buffer: 0 });
  m.addLayer({ id: "chunks", type: "fill", source: "chunks", paint: { "fill-color": DYNAMIC[theme].chunks["fill-color"], "fill-opacity": VOID, "fill-opacity-transition": { duration: 0 }, "fill-antialias": false } }, before);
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
// the round map in the corner looks further out, like a radar
let mini = null;
if (!phone.matches) {
  mini = new maplibre.Map({ container: "mini-map", style: style(true, theme, lang), center: map.getCenter(), zoom: 10, interactive: false, attributionControl: false, fadeDuration: 0 });
  mini.getCanvas().tabIndex = -1; mini.on("load", () => { addChunks(mini); addRails(mini, true); });
  map.on("move", () => { mini.jumpTo({ center: map.getCenter(), zoom: Math.max(7, map.getZoom() - 3) }); $("#radar path").setAttribute("transform", `rotate(${map.getBearing().toFixed(1)} 80 80)`); });
}

function drawBlip(k) {
  return new Promise((done, fail) => {
    const img = new Image(76, 76); img.onload = () => done(img); img.onerror = fail;
    // the whole sticker is printed twice: an ink shadow a touch off register, then the drawing
    img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="-3.5 -3.5 40 40"><g transform="translate(1.1 1.5)" style="filter:brightness(0)" opacity=".75">${ICON[k]}</g>${ICON[k]}</svg>`);
  });
}
const geo = () => ({ type: "FeatureCollection", features: shown().map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lng, p.lat] }, properties: { id: p.id, icon: offer(p), rank: p.links || 0, dim: p.status === "open" ? 1 : 0.45 } })) });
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
const shapes = things(map, { from: RISE[0], light: () => weak, day: () => theme === "light" });
// a device that cannot keep up gets fewer trees and no cars, by itself
let slow = 0, last = 0; map.on("render", () => { const now = performance.now(), d = now - last; last = now; if (weak || document.hidden || d > 400 || !map.isMoving()) return; slow = d > 45 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 45) { weak = true; map.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); shapes.refill(); } });
window.losAntwerpos = () => ({ things: shapes.count(), gold: Object.keys(houses.at).length, bird: pigeon.high,  zoom: map.getZoom(), pitch: map.getPitch(), walls: map.getLayer("wall") ? map.getLayoutProperty("wall", "visibility") !== "none" : false }); // read by the tests
let ready = false;
map.on("load", async () => {
  await Promise.all(Object.keys(ICON).map(async (k) => map.addImage(k, await drawBlip(k), { pixelRatio: 2 })));
  addChunks(map); addRails(map); addTrains();
  map.addSource("places", { type: "geojson", data: geo(), cluster: true, clusterRadius: 34, clusterMaxZoom: 12 });
  map.addLayer({ id: "heap", type: "circle", source: "places", filter: ["has", "point_count"], paint: { "circle-color": "#d9482b", "circle-stroke-color": "#101d31", "circle-stroke-width": 2.5, "circle-radius": ["step", ["get", "point_count"], 13, 20, 17, 100, 23] } });
  map.addLayer({ id: "heap-n", type: "symbol", source: "places", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true }, paint: { "text-color": "#fff" } });
  map.addLayer({ id: "blips", type: "symbol", source: "places", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["get", "icon"], "icon-allow-overlap": ["step", ["zoom"], false, 14.5, true], "icon-padding": 0, "symbol-sort-key": ["-", 0, ["get", "rank"]], "icon-size": ["interpolate", ["linear"], ["zoom"], 9, ["case", [">", ["get", "rank"], 25], 0.85, 0.62], 15, ["case", [">", ["get", "rank"], 25], 1.3, 0.92], 18, ["case", [">", ["get", "rank"], 25], 1.6, 1.25]] }, paint: { "icon-opacity": ["get", "dim"] } });
  map.addLayer(shapes, "street-name"); ready = true; gold(); areaName(); seenNow(); if (boot.hidden) build();
  for (const l of ["blips", "heap"]) { map.on("mouseenter", l, () => (map.getCanvas().style.cursor = "pointer")); map.on("mouseleave", l, () => (map.getCanvas().style.cursor = "")); }
  map.on("click", "blips", (e) => select(e.features[0].properties.id, { move: false }));
  map.on("click", "heap", async (e) => { const f = e.features[0]; const z = await map.getSource("places").getClusterExpansionZoom(f.properties.cluster_id); hop(f.geometry.coordinates, Math.min(z + 0.3, 16)); });
});
// houses that hold a place are gold (site/tagged.json, made by scripts/build-tagged.mjs); with a filter on, only those that fit it
let houses = { pieces: [], at: {} }; const spot = (p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
const gold = () => {
  const use = new Set(); for (const p of shown()) if (p.status === "open") { const r = houses.at[spot(p)]?.[3]; if (r?.length) for (let i = r[0]; i < r[1]; i++) use.add(i); }
  map.getSource("tagged").setData({ type: "FeatureCollection", features: [...use].map((i) => { const [h, low, flat] = houses.pieces[i], ring = []; for (let j = 0; j < flat.length; j += 2) ring.push([flat[j], flat[j + 1]]); return { type: "Feature", properties: { h: h + 0.2, low }, geometry: { type: "Polygon", coordinates: [ring] } }; }) });
};
/** The highest point of the building of this place: [lng, lat, metres]. */
const perch = (p) => houses.at[spot(p)] || [p.lng, p.lat, 0];
fetch("/tagged.json").then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { houses = d; if (ready) gold(); if (current) sit(current); }).catch(() => {}); // without it the map still works, only all in blue
const redraw = () => { if (ready) { map.getSource("places").setData(geo()); gold(); } };

// ---------- camera: cuts and holds, no long glides ----------
let trip = 0;
const pad = () => (phone.matches ? { bottom: current ? 260 : 0 } : { left: SIDE, right: current ? 340 : 0 });
const hop = (center, zoom) => map.easeTo({ center, zoom, padding: pad(), duration: calm.matches ? 0 : 420 });
async function travel(name, center, zoom) {
  const me = ++trip;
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
  if (map.getZoom() > 13.6) near(["suburb", "neighbourhood"], 420);
  if (!best) near(["city", "town", "village"], 500);
  if (!best || best.n === area) return;
  area = best.n; const n = $("#area"); n.textContent = area; n.classList.remove("in"); void n.offsetWidth; n.classList.add("in");
}
map.on("idle", () => { areaName(); seenNow(); });

// ---------- legend and search ----------
/** Bold in the legend = drawn on the map right now. Light = not at this zoom or in this part of town. */
function seenNow() {
  if (!ready) return;
  const c = map.getCanvas(), from = phone.matches ? 0 : SIDE - 10, ids = new Set(map.queryRenderedFeatures([[from, 0], [c.clientWidth, c.clientHeight]], { layers: ["blips"] }).map((f) => f.properties.id));
  const now = new Set([...ids].flatMap((id) => byId.get(id)?.cats || []));
  for (const b of document.querySelectorAll(".cat")) { const yes = now.has(b.dataset.cat); b.classList.toggle("away", !yes); b.querySelector(".sr").textContent = t(yes ? "now" : "away"); b.title = yes ? "" : t("awayTip"); }
}
function buildLegend() {
  const count = {}; for (const p of places) for (const c of p.cats) count[c] = (count[c] || 0) + 1;
  $("#legend").replaceChildren(...Object.keys(GROUPS).map((g) => {
    const list = el("ul");
    for (const c of CATEGORIES.filter((x) => x.group === g && count[x.id])) {
      const b = el("button", { type: "button", className: "cat" }, svgIcon(catIcon(c.id)), el("span", { className: "cat-name", textContent: t(c.id) }), el("span", { className: "sr" }));
      b.dataset.cat = c.id; b.setAttribute("aria-pressed", on.has(c.id));
      b.onclick = () => { on.has(c.id) ? on.delete(c.id) : on.add(c.id); refresh(); };
      list.append(el("li", {}, b));
    }
    return el("section", {}, el("h2", { textContent: t(`g_${g}`) }), list);
  }));
}
function refresh() {
  for (const b of document.querySelectorAll(".cat")) b.setAttribute("aria-pressed", on.has(b.dataset.cat));
  const q = fold($("#search").value.trim()), list = shown();
  const hits = q ? list.filter((p) => fold(`${p.name} ${p.address} ${LABEL[offer(p)]} ${words(offer(p))} ${p.cats.map((c) => `${CAT[c].label} ${words(c)}`).join(" ")} ${facts(p).map((x) => `${x} ${words(x)}`).join(" ")}`).includes(q)) : on.size ? list : null;
  $("#all").hidden = !on.size;
  $("#count").textContent = hits ? t("count", hits.length) : "";
  // how many per city, on the button of the city itself
  const sum = CITIES.map(() => 0); for (const p of hits || places) { let b = 0, far = 1e9; CITIES.forEach(([, x, y], i) => { const d = Math.hypot((p.lng - x) * 0.63, p.lat - y); if (d < far) { far = d; b = i; } }); sum[b]++; } document.querySelectorAll("#cities small").forEach((n, i) => (n.textContent = sum[i].toLocaleString(locale())));
  $("#results").hidden = !hits; $("#legend-box").hidden = !!q;
  if (hits) {
    const c = map.getCenter(), rank = (p) => { const n = fold(p.name); return !q || n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3; }, near = (p) => (p.lng - c.lng) ** 2 * 0.4 + (p.lat - c.lat) ** 2;
    $("#results").replaceChildren(...[...hits].sort((a, b) => rank(a) - rank(b) || near(a) - near(b)).slice(0, 60).map((p) => { const b = el("button", { type: "button", className: "hit" }, svgIcon(offer(p)), el("span", {}, el("b", { textContent: p.name }), el("small", { textContent: `${label(offer(p))}, ${p.address || cityOf(p)}` }))); b.onclick = () => select(p.id, { move: true }); return el("li", {}, b); }), ...(hits.length > 60 ? [el("li", { className: "more", textContent: t("sixty") })] : hits.length ? [] : [el("li", { className: "more", textContent: t("none") })]));
  }
  redraw(); seenNow();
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
  sit(p);
  if (move || phone.matches) { const inView = map.getBounds().contains([p.lng, p.lat]); if (inView || calm.matches) hop([p.lng, p.lat], Math.max(map.getZoom(), 16)); else travel(cityOf(p) || p.name, [p.lng, p.lat], 16); }
  if (move) $("#t-close").focus({ preventScroll: true });
}
/** "Nu open, tot 18:00", above the hours themselves. Nothing when the hours are too unusual to be sure. */
function nowOpen(p) {
  const s = p.status === "open" && state(p.hours, brussels()); if (!s) return null;
  const when = s.at === undefined ? "" : t(s.open ? "until" : "from", `${s.later ? `${dayName(s.day, lang)} ` : ""}${time(s.at)}`);
  return el("span", { className: `now ${s.open ? "is-open" : "is-shut"}` }, el("b", { textContent: t(s.open ? "openNow" : "shutNow") }), when, s.holiday ? el("small", { textContent: t("holiday") }) : null);
}
const sit = (p) => { const [x, y, h] = perch(p); pigeon.go([x, y], h); };
function ticket(p) {
  const row = (k, v) => v && el("div", { className: "row" }, el("dt", { textContent: t(k) }), el("dd", {}, v));
  $("#t-icon").replaceChildren(svgIcon(offer(p))); $("#t-name").textContent = p.name;
  $("#t-cats").textContent = [...new Set([label(offer(p)), ...p.cats.map((c) => t(c))])].slice(0, 3).join(" · ");
  const link = (href, text) => el("a", { href, textContent: text, target: "_blank", rel: "noopener" });
  const closed = p.status !== "open";
  $("#t-rows").replaceChildren(...[
    row("Status", closed ? t(p.status) : null), row(p.address ? "Address" : "City", p.address || cityOf(p)), row("Offers", facts(p).map((x) => t(x)).join(", ")), row("Hours", p.hours && el("span", {}, nowOpen(p), ...readable(p.hours, lang).map((x) => el("span", { className: "line", textContent: x })))), row("Phone", p.tags?.phone && el("a", { href: `tel:${p.tags.phone.split(/[;,]/)[0].replace(/[^+\d]/g, "")}`, textContent: p.tags.phone.split(/[;,]/)[0] })),
    row("Website", p.website && link(p.website, new URL(p.website).hostname.replace(/^www\./, ""))), row("Source", p.osm && (p.osm.startsWith("overture/") ? link("https://docs.overturemaps.org/attribution/", "Overture Maps") : link(`https://www.openstreetmap.org/${p.osm}`, "OpenStreetMap"))),
  ].filter(Boolean));
  const s = $("#stamp"), ok = p.result === "confirmed";
  s.className = ok ? "ok" : "no"; s.replaceChildren(el("b", { textContent: t(ok ? "checked" : "unchecked") }), el("span", { textContent: p.checkedAt ? date(p.checkedAt) : t("never") }));
  $("#t-maps").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address || `${p.lat},${p.lng}`}`)}`;
}
function close() { if (!current) return; current = null; $("#ticket").hidden = true; history.replaceState(null, "", location.pathname); }
$("#t-close").onclick = () => { close(); $("#search").focus({ preventScroll: true }); };
$("#t-share").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = t("copied"); } catch { b.textContent = t("copyBar"); } setTimeout(() => (b.textContent = t("copy")), 1800); };
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!boot.hidden) enter(); else if (document.body.classList.contains("panel-open")) closePanel(); else close(); } });

const closePanel = () => { document.body.classList.remove("panel-open"); $("#menu").setAttribute("aria-expanded", "false"); };
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", document.body.classList.toggle("panel-open"));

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
  $("#checked").textContent = lastCheck ? t("last", date(lastCheck)) : t("first"); map.getCanvas().setAttribute("aria-label", t("canvas")); ride.title = ride.ariaLabel = t(ride.getAttribute("aria-pressed") === "true" ? "transitOff" : "transitOn"); tiltState(tilt.getAttribute("aria-pressed") === "true");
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
  for (const [m, small] of [[map, false], [mini, true]]) {
    if (!m?.getLayer("chunks")) { m?.once("load", () => setTimeout(repaint)); continue; }
    for (const l of style(small, theme, lang).layers) { for (const [k, v] of Object.entries(l.paint || {})) m.setPaintProperty(l.id, k, v); if (l.layout?.["text-field"]) m.setLayoutProperty(l.id, "text-field", l.layout["text-field"]); }
    for (const [id, paint] of Object.entries(DYNAMIC[theme])) for (const [k, v] of Object.entries(paint)) if (m.getLayer(id)) m.setPaintProperty(id, k, v);
  }
}

async function load() {
  try {
    const r = await fetch("/api/places"); if (!r.ok) throw 0;
    const d = await r.json(); places = d.places.filter(inZone); byId = new Map(places.map((p) => [p.id, p]));
    lastCheck = d.lastCheck; buildLegend(); refresh(); words3();
    const id = Number(location.hash.match(/^#place-(\d+)$/)?.[1]); if (id) { const p = byId.get(id); if (p) { map.jumpTo({ center: [p.lng, p.lat], zoom: 16 }); select(id, { move: false }); } }
  } catch { $("#count").textContent = ""; $("#problem").hidden = false; }
}
$("#retry").onclick = () => { $("#problem").hidden = true; load(); };
load();
