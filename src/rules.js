// Pure rules, shared by the Worker, the build script and the tests: no network, no storage.
import { CAT } from "../site/js/categories.js";
import { ALLOWED, OTHERS } from "./europe.js";

export const STATUSES = ["open", "temporarily closed", "closed", "removed"];
export const FIELDS = ["name", "cats", "lat", "lng", "address", "hours", "website", "status"];

// ---------- EU + UK only ----------
const inRing = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const inPoly = (rings, x, y) => inRing(rings[0], x, y) && !rings.slice(1).some((r) => inRing(r, x, y));
const segDist = (x, y, [ax, ay], [bx, by]) => {
  const k = Math.cos((y * Math.PI) / 180), dx = (bx - ax) * k, dy = by - ay, px = (x - ax) * k, py = y - ay;
  const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - t * dx, py - t * dy);
};
/** True in the EU or the UK. Piers and quays just off the simplified coastline (about 6 km) still count. */
export function inEuOrUk(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (OTHERS.some((p) => inPoly(p, lng, lat))) return false; // first: Monaco lies inside the outline of France
  if (ALLOWED.some((p) => inPoly(p, lng, lat))) return true;
  const nearest = (list) => Math.min(...list.filter((p) => Math.abs(p[0][0][0] - lng) < 40).map((p) => p[0].reduce((d, pt, i) => (i ? Math.min(d, segDist(lng, lat, p[0][i - 1], pt)) : d), 9)));
  const coast = nearest(ALLOWED);
  return coast < 0.055 && coast < nearest(OTHERS);
}

// ---------- validation ----------
const TEXT = { name: 160, address: 240, hours: 300, website: 400 };
/** Checks one set of fields. Returns { value, errors }. */
export function cleanPlace(input, { create = false } = {}) {
  const value = {}, errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) return { value, errors: ["A place must be an object"] };
  for (const k of Object.keys(input)) if (!FIELDS.includes(k)) errors.push(`Unknown field: ${k}`);
  for (const [k, max] of Object.entries(TEXT)) {
    if (!(k in input)) continue;
    const v = String(input[k] ?? "").trim();
    if (v.length > max) errors.push(`${k} is longer than ${max} characters`);
    else value[k] = v;
  }
  if ("name" in value && !value.name) errors.push("A place needs a name");
  if (value.website) { let ok = false; try { ok = ["http:", "https:"].includes(new URL(value.website).protocol); } catch {} if (!ok) errors.push("The website must start with http:// or https://"); }
  if ("cats" in input) {
    const cats = [...new Set([].concat(input.cats ?? []))];
    if (!cats.length) errors.push("Pick at least one category");
    for (const x of cats) if (!Object.hasOwn(CAT, x)) errors.push(`Unknown category: ${x}`);
    value.cats = cats;
  }
  if ("status" in input) { if (STATUSES.includes(input.status)) value.status = input.status; else errors.push(`Unknown status: ${input.status}`); }
  if ("lat" in input || "lng" in input) {
    const lat = Number(input.lat), lng = Number(input.lng);
    if (input.lat === "" || input.lng === "" || input.lat == null || input.lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) errors.push("Latitude and longitude must both be numbers");
    else if (!inEuOrUk(lat, lng)) errors.push("This location is outside the EU and the UK");
    else { value.lat = lat; value.lng = lng; }
  }
  if (create) for (const k of ["name", "cats", "lat"]) if (!(k in value) && !errors.length) errors.push(`Missing: ${k === "lat" ? "location" : k}`);
  return { value, errors };
}

// ---------- names and distance ----------
export const norm = (s) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ").replace(/['’`.]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function similarity(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  const X = new Set(x.split(" ")), Y = new Set(y.split(" "));
  const common = [...X].filter((t) => Y.has(t) && t.length > 1);
  const small = Math.min(X.size, Y.size);
  // "Kruidvat" and "Kruidvat Antwerpen Meir" are the same shop when they stand in the same spot
  if (common.length === small && common.join("").length >= 4) return 0.9;
  return (2 * common.length) / (X.size + Y.size);
}
export function metres(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
export const isSamePlace = (a, b) => norm(a.name) === norm(b.name) && metres(a, b) < 40;

// ---------- fact check against OpenStreetMap ----------
const KINDS = ["shop", "amenity", "tourism", "leisure", "historic", "office", "craft", "railway", "public_transport", "aeroway", "healthcare"];
const GONE = ["disused", "was", "abandoned", "demolished", "razed"];
const BIG = new Set(["park", "zoo", "cemetery", "fort", "airport", "mall", "sport", "hospital", "fishing", "parking"]);
export const radius = (p) => (p.cats.some((c) => BIG.has(c)) ? 150 : 80);

export function overpassQuery(places) {
  const keys = [...KINDS, ...GONE.flatMap((g) => [`${g}:shop`, `${g}:amenity`])].join("|");
  return `[out:json][timeout:50];(${places.map((p) => `nwr(around:${radius(p)},${p.lat},${p.lng})["name"][~"^(${keys})$"~"."];`).join("")});out tags center qt;`;
}
const osmAddress = (t) => {
  const street = t["addr:street"] && t["addr:housenumber"] ? `${t["addr:street"]} ${t["addr:housenumber"]}` : "";
  return street ? [street, [t["addr:postcode"], t["addr:city"]].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "";
};
// what a place offers: decides its icon and the "Good to know" line on the ticket
const KEEP = [...KINDS, "cuisine", "sport", "clothes", "memorial", "artwork_type", "museum", "religion", "building", "takeaway", "delivery", "outdoor_seating", "internet_access", "wheelchair", "fee", "phone", "contact:phone", "parking", "vending"];
const keepTags = (t) => Object.fromEntries(KEEP.filter((k) => t[k] && !/kosher|jewish|halal/i.test(t[k])).map((k) => [k.replace("contact:", ""), String(t[k]).slice(0, 80)]));
/** Compares one place with the OpenStreetMap objects around it. Only ever suggests; a missing object proves nothing. */
export function compare(place, elements) {
  let best = null;
  for (const e of elements) {
    const at = { lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon };
    if (at.lat == null || !e.tags) continue;
    const score = Math.max(...["name", "name:nl", "name:en", "name:fr", "brand", "alt_name"].map((k) => similarity(place.name, e.tags[k])));
    const dist = metres(place, at);
    if (score < 0.6 || (e.type === "node" && dist > radius(place))) continue;
    const gone = !KINDS.some((k) => e.tags[k] && e.tags[k] !== "vacant");
    const rank = (gone ? 0 : 10) + score * 5 - dist / 200;
    if (!best || rank > best.rank) best = { e, at, dist, gone, rank };
  }
  if (!best) return { result: "unverified", suggestions: [], tags: {} };
  const { e, at, dist, gone } = best, t = e.tags;
  const osm = `${e.type}/${e.id}`, suggestions = [];
  const add = (kind, set, reason) => suggestions.push({ kind, set, reason, osm });
  if (gone) {
    if (place.status !== "closed") add("closed", { status: "closed" }, `OpenStreetMap lists ${t.name} as no longer in use`);
    return { result: "confirmed", osm, suggestions, tags: {} };
  }
  if (place.status === "closed") add("reopened", { status: "open" }, "OpenStreetMap lists this place as in use");
  if (similarity(place.name, t.name) < 0.9) add("name", { name: t.name.slice(0, 160) }, `OpenStreetMap calls it ${t.name}`);
  if (e.type === "node" && dist > 45 && !place.cats.some((c) => BIG.has(c)) && inEuOrUk(at.lat, at.lng)) add("moved", { lat: at.lat, lng: at.lng }, `OpenStreetMap puts it ${Math.round(dist)} m away`);
  const address = osmAddress(t), hours = (t.opening_hours || "").slice(0, 300), website = t.website || t["contact:website"] || "";
  if (address && !place.address) add("address", { address: address.slice(0, 240) }, "No address yet");
  if (hours && hours !== place.hours) add("hours", { hours }, place.hours ? "Opening hours differ" : "No opening hours yet");
  if (website && !place.website && !cleanPlace({ website }).errors.length) add("website", { website }, "No website yet");
  return { result: "confirmed", osm, suggestions, tags: keepTags(t) };
}
