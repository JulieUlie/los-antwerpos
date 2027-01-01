// The real sun above the four cities (Julie, 1 Jan 2027): when it sets outside, it sets in Los Antwerpos, in light and in dark mode alike.
const rad = Math.PI / 180;
/** Height of the sun in degrees above the horizon, seen from between the four cities. */
export function sunHeight(ms = Date.now(), lng = 4.35, lat = 51.05) {
  const n = ms / 864e5 - 10957.5, M = (357.5291 + 0.98560028 * n) * rad, L = (280.46 + 0.9856474 * n) * rad, e = L + (1.915 * Math.sin(M) + 0.02 * Math.sin(2 * M)) * rad, tilt = 23.439 * rad;
  const dec = Math.asin(Math.sin(tilt) * Math.sin(e)), ra = Math.atan2(Math.cos(tilt) * Math.sin(e), Math.cos(e)), turn = ((18.697374558 + 24.06570982441908 * n) * 15 + lng) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(turn)) / rad;
}
/** night: 0 until the sun touches the horizon, 1 about an hour later; glow: the warm light around it. In steps, so the map is only repainted now and then. */
export function sky(ms) {
  const h = sunHeight(ms), part = (x) => Math.max(0, Math.min(1, x));
  return { night: Math.round(part((-0.83 - h) / 7) * 8) / 8, glow: Math.round(part(h > -0.83 ? (4 - h) / 4.83 : (h + 6) / 5.17) * 4) / 4 };
}
