// The well-known quarters, each with a floor of its own colour (Julie, 1 Jan 2027), so it is clear where you are.
// Only quarters that go by this name in public; the outline is a rough one around their streets. A colour says nothing about who lives there
// (Belgium keeps no figures on religion per neighbourhood): it only sets neighbours apart. Gold, green and blue stay for buildings, parks and water.
const KX = 70, KY = 111.2, CELL = 0.025; // km per degree, km per square
const PURPLE = "#9a7bc0", TEAL = "#2c8a80", RED = "#d9482b", PINK = "#f0a08f", BROWN = "#9c6238";
/** line: along these points, or around one; km: how far to either side. Where two meet, the first one has the ground. */
export const QUARTERS = [
  { id: "chinatown", nl: "Chinatown", colour: RED, km: 0.09, line: [[4.4207, 51.2186], [4.4209, 51.2213]] },
  { id: "diamond", nl: "Diamantwijk", en: "Diamond quarter", fr: "Quartier du diamant", colour: TEAL, km: 0.1, line: [[4.4189, 51.2145], [4.4186, 51.2159], [4.4192, 51.2164]] },
  { id: "jewish", nl: "Joodse wijk", en: "Jewish quarter", fr: "Quartier juif", colour: PURPLE, km: 0.33, line: [[4.4222, 51.2125], [4.4208, 51.2095], [4.4185, 51.2062]] },
  { id: "turnhoutsebaan", nl: "Turnhoutsebaan", colour: PINK, km: 0.13, line: [[4.4291, 51.2171], [4.4309, 51.2161], [4.4351, 51.2148], [4.4408, 51.2138], [4.4449, 51.2151]] },
  { id: "driekoningen", nl: "Driekoningenstraat", colour: BROWN, km: 0.11, line: [[4.4188, 51.1956], [4.4214, 51.1963], [4.4231, 51.1971]] },
  { id: "matonge", nl: "Matongé", fr: "Matonge", colour: RED, km: 0.13, line: [[4.3621, 50.8375], [4.3651, 50.8368], [4.3688, 50.8359]] },
  { id: "brabant", nl: "Brabantstraat", fr: "Rue de Brabant", colour: PINK, km: 0.11, line: [[4.3617, 50.8584], [4.3639, 50.861], [4.3664, 50.8638]] },
  { id: "anatolia", nl: "Klein Anatolië", en: "Little Anatolia", fr: "Petite Anatolie", colour: TEAL, km: 0.13, line: [[4.369, 50.8563], [4.3716, 50.8607], [4.3728, 50.863]] },
  { id: "marollen", nl: "Marollen", fr: "Les Marolles", colour: PURPLE, km: 0.17, line: [[4.3448, 50.8349], [4.3475, 50.8366], [4.35, 50.8391]] },
  { id: "sleepstraat", nl: "Sleepstraat", colour: PINK, km: 0.1, line: [[3.7269, 51.0617], [3.7291, 51.0641]] },
  { id: "patershol", nl: "Patershol", colour: PURPLE, km: 0.14, line: [[3.7232, 51.0585], [3.7243, 51.0574]] },
];
/** Kilometres from a point to the line of a quarter. */
export function away(q, [lng, lat]) {
  const p = q.line.map(([x, y]) => [(x - lng) * KX, (y - lat) * KY]); let best = Math.hypot(...p[0]);
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, -(a[0] * d[0] + a[1] * d[1]) / (d[0] ** 2 + d[1] ** 2))); best = Math.min(best, Math.hypot(a[0] + d[0] * t, a[1] + d[1] * t)); }
  return best;
}
export const quarterAt = (at) => QUARTERS.find((q) => away(q, at) <= q.km);
/** Squares like the edge of the land: one shape for the floor, one for the line around it, one point for the name. */
export function floors() {
  const features = [], dx = CELL / KX, dy = CELL / KY;
  for (const q of QUARTERS) {
    const xs = q.line.map((p) => p[0]), ys = q.line.map((p) => p[1]), i0 = Math.floor((Math.min(...xs) - q.km / KX) / dx), i1 = Math.ceil((Math.max(...xs) + q.km / KX) / dx), j0 = Math.floor((Math.min(...ys) - q.km / KY) / dy), j1 = Math.ceil((Math.max(...ys) + q.km / KY) / dy);
    const mine = (i, j) => quarterAt([(i + 0.5) * dx, (j + 0.5) * dy]) === q, at = (i, j) => [+(i * dx).toFixed(6), +(j * dy).toFixed(6)], floor = [], edge = [];
    for (let j = j0; j <= j1; j++) for (let i = i0, run = null; i <= i1 + 1; i++) { const m = mine(i, j); if (m && run === null) run = i; if (!m && run !== null) { floor.push([[at(run, j), at(i, j), at(i, j + 1), at(run, j + 1), at(run, j)]]); run = null; } if (m !== mine(i - 1, j)) edge.push([at(i, j), at(i, j + 1)]); if (m !== mine(i, j - 1)) edge.push([at(i, j), at(i + 1, j)]); }
    const properties = { id: q.id, c: q.colour, name: q.nl, "name:nl": q.nl, "name:en": q.en || q.nl, "name:fr": q.fr || q.nl };
    features.push({ type: "Feature", properties, geometry: { type: "MultiPolygon", coordinates: floor } }, { type: "Feature", properties, geometry: { type: "MultiLineString", coordinates: edge } }, { type: "Feature", properties, geometry: { type: "Point", coordinates: q.line[q.line.length >> 1] } });
  }
  return { type: "FeatureCollection", features };
}
