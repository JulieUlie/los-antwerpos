// The part of the world that exists for now: Antwerp, Mechelen, Brussels and Ghent (Julie, 1 Jan 2027).
// Outside it the land pales in chunks, at every zoom level, without an edge line, and holds no places. It never stops: the map fills the browser (Julie, 1 Jan 2027).
// Places outside stay in the store and on the admin page. To open up more, add a city here.
export const LAND = [["Antwerp", 4.42, 51.215, 12.5], ["Mechelen", 4.479, 51.028, 6], ["Brussels", 4.365, 50.848, 9.5], ["Ghent", 3.728, 51.048, 8]]; // name, lng, lat, km
export const BOUNDS = [[3.4, 50.6], [4.85, 51.5]]; // the view stays inside this, so the land always fills the screen
/** The furthest zoom at which this screen is still full, for any size of browser. */
export const farthest = (width, height) => { const y = (l) => Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360)) / (2 * Math.PI), [[W, S], [E, N]] = BOUNDS; return Math.log2(Math.max((width * 360) / (E - W), height / (y(N) - y(S))) / 512); };
const PALE = 0.5; // how pale the land without places is
const FADE = 7, KX = 70, KY = 111.2; // km
/** Kilometres outside the nearest city; below zero is inside. */
export const outside = ({ lng, lat }) => Math.min(...LAND.map(([, x, y, r]) => Math.hypot((lng - x) * KX, (lat - y) * KY) - r));
export const inZone = (p) => outside(p) <= 0;
/** Squares of about 1 km. void = how pale a chunk is, r = km from Antwerp, for the build-up at the start. */
export function chunks() {
  const [[W, S], [E, N]] = BOUNDS, dx = 0.016, dy = 0.01, features = [];
  const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d], [a, b]], nx = Math.round((E - W) / dx), ny = Math.round((N - S) / dy);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = W + i * dx, y = S + j * dy, mid = { lng: x + dx / 2, lat: y + dy / 2 };
    const noise = (Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1) - 0.5, t = (outside(mid) - 1) / FADE;
    const gone = t <= 0 ? 0 : Math.min(1, Math.max(0, Math.round((t + noise * 0.55) * 5) / 5));
    features.push({ type: "Feature", properties: { void: +(gone * PALE).toFixed(2), r: Math.hypot((mid.lng - LAND[0][1]) * KX, (mid.lat - LAND[0][2]) * KY) }, geometry: { type: "Polygon", coordinates: [box(x, y, x + dx, y + dy)] } });
  }
  features.push({ type: "Feature", properties: { void: PALE, r: 0 }, geometry: { type: "Polygon", coordinates: [box(-30, 30, 40, 72), box(W, S, W + nx * dx, S + ny * dy).reverse()] } });
  return { type: "FeatureCollection", features };
}
