// Sjarel, the city pigeon and mascot. Julie (1 Jan 2027): less tacky, better movement, a slight glow. So no cap or scarf: a proud town pigeon
// with a green and violet neck, two wing bars and his old race ring. Parts turn on their own joint, with transforms only.
import { larger } from "./things.js";
const INK = "#14243b", BLUE = "#93a8c6", PALE = "#c6d2e3", DEEP = "#556a8c", DARK = "#33455f";
const p = (d, fill, w = 2.6) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const ink = (d, w = 1.6, c = DEEP) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tail = `<g class="tail">${p("M38 70L5 82C1 84 3 91 8 91L44 84z", DEEP)}${flat("M12 81L5.5 83.300C2.800 84.600 4.200 89.700 8 89.700L16 88.600z", DARK)}${ink("M17 84L39 77", 1.5, PALE)}</g>`;
const foot = (x, far) => { const d = `M${x} 88V105M${x} 105L${x - 7} 109M${x} 105L${x + 10} 109M${x} 105L${x + 3} 110`; return ink(d, 6.4, INK) + ink(d, 3, far ? "#b8584c" : "#e0705a"); };
const legs = `<g class="legs">${foot(56, true)}${foot(70)}${p("M66.500 95h7v4.400h-7z", "#f2b134", 1.5)}</g>`;
const body = p("M24 78C32 62 50 52 66 49C80 46 94 44 102 49C109 60 106 77 94 87C80 97 54 96 38 88C31 85 26 82 24 78z", BLUE, 3) + flat("M76 92C88 90 99 81 103 69C105 60 103 53 101 50.500C104 62 92 78 72 86z", PALE) + ink("M84 73q3 2.500 6 0M80 80q3 2.500 6 0M89 65q2.500 2 5 0", 1.5);
const head = p("M70 56C73 45 73 36 75 27C78 13 89 7 99 10.500C108 14 111.500 23 108.500 32C106 41 109 47 107 55C99 66 80 66 70 56z", BLUE, 3)
  + flat("M73 46C82 54 97 55 106.500 46C107 49 107.700 51.500 107 54.500C98 64.500 80.500 64.500 71.500 55.500z", "#3f8f84") + flat("M74.300 39C82 46 97 47 106.300 39.500C106.100 42 106.200 44 106.600 46.200C97 54.500 82 53.500 73 46z", "#8a6aae");
const face = p("M107 23C113 22.500 119 26 121.500 30.500C117 32 111 32 106 31z", DARK, 2.2) + ink("M108 28.500C112 29 116 29.500 119.500 30.300", 1.2, PALE) + p("M105.500 22.500C107.500 18.800 112.500 19.500 113 23C111 25.300 107.500 25.300 105.500 22.500z", "#fffaf0", 1.7)
  + `<g class="eye"><circle cx="97.500" cy="22.500" r="5" fill="#ef8f3c" stroke="${INK}" stroke-width="1.900"/><circle cx="98.300" cy="22.600" r="2.800" fill="${INK}"/><circle cx="99.500" cy="21.300" r="1.100" fill="#fff"/></g>` + ink("M90 29q4 3 8 1.500", 1.5);
const upper = `<g class="upper">${head}${face}</g>`;
const wing = `<g class="wing">${p("M37 66C50 52 74 51 84 62C88 75 75 87 57 87.500C42 88 26 88 13 85.500C20 77 28 72 37 66z", PALE)}${flat("M57 54.700C62 63 59 77 50 87.300L57 87.200C66 78 68.500 64 64.500 53.700zM71 54.500C75 62 73 74 65 86L71 84.300C79 76 81 65 78 57z", DARK)}${ink("M19 84L38 79M27 78L41 74", 1.5)}</g>`;
const feathers = (fill, bar) => p("M50 64C38 48 30 26 35 2C38-1 42 1 43 5C45 1 50 2 51 7C54 4 58 6 59 11C62 9 66 12 67 17C74 30 82 46 82 60C74 69 58 70 50 64z", fill) + flat("M37 26C48 33 62 35 73 31.500L77 40C64 44 49 42 39.500 35z", bar) + ink("M43 8L48 50M51 10L56 51M59 14L64 52", 1.5);
const small = (x) => x.replace(/ (fill|stroke|stroke-width)="[^"]*"/g, ""); // the same bird twice behind himself, thicker and in yellow
const svg = (k, inner) => `<svg class="pose pose-${k}" viewBox="0 0 124 120" aria-hidden="true"><g class="halo h2">${small(inner)}</g><g class="halo h1">${small(inner)}</g>${inner.replace(/(\.\d*?[1-9])0+(?=["\s,LCzMhv])/g, "$1")}</svg>`;
export const PIGEON = svg("stand", `${tail}${legs}<g class="trunk">${body}${upper}${wing}</g>`) + svg("fly", `<g class="lift"><g class="flap far">${feathers(BLUE, DARK)}</g>${tail}${ink("M58 90L46 97M70 91L58 99", 5.600, INK)}${ink("M58 90L46 97M70 91L58 99", 2.600, "#e0705a")}${body}${upper}<g class="flap near">${feathers(PALE, DARK)}</g></g>`);
const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") ?? { matches: true };

export class Pigeon {
  constructor(maplibre, map) {
    this.map = map; this.high = 0; this.hop = 0; this.el = document.createElement("div"); this.el.className = "pigeon"; this.el.setAttribute("aria-hidden", "true"); this.el.innerHTML = `<div class="bird">${PIGEON}</div>`;
    this.bird = this.el.firstChild; this.pose("stand");
    this.marker = new maplibre.Marker({ element: this.el, anchor: "bottom" });
    map.on("move", () => this.sit());
    setInterval(() => this.idle(), 2600);
  }
  pose(p) { this.bird.dataset.pose = p; }
  /** Puts him on the roof, not on the icon (Julie): the point `high` metres above the street, seen by the same camera as the houses. */
  sit() {
    if (!this.at) return;
    this.size(1); const m = this.map, p = (m.getPitch() * Math.PI) / 180, grown = Math.max(0, Math.min(1, (m.getZoom() - 14.7) / 0.9));
    if (p < 0.1 || !grown) { this.marker.setOffset([0, -Math.round(14 + this.hop)]); return; }
    const here = this.marker.getLngLat(), s = m.project(here), c = m.project(m.getCenter()), D = (m.getCanvas().height / m.getPixelRatio()) * 1.5, sin = Math.sin(p), cos = Math.cos(p);
    const h = (this.high * (this.free ? larger(m.getZoom(), this.high) : 1) * grown * 512 * 2 ** m.getZoom()) / (40075016.7 * Math.cos((here.lat * Math.PI) / 180)), up = c.y - s.y, x = s.x - c.x;
    const g = (up * D) / (D * cos - up * sin), w = D + g * sin, w2 = Math.max(D * 0.1, w - h * cos), up2 = (D * (g * cos + h * sin)) / w2, x2 = (x * w) / w2;
    this.size(D / w2); this.marker.setOffset([x2 - x, up - up2 - this.hop + 3]);
  }
  /** He grows and shrinks with the city when you scroll (Julie), within limits: always recognisable, never in the way. `near` = how close the camera is to him. */
  size(near) {
    const k = Math.max(0.3, Math.min(2.4, 2 ** ((this.map.getZoom() - 16.7) * 0.8) * Math.max(0.7, Math.min(1.4, near)))).toFixed(3);
    if (k !== this.scale) this.bird.style.scale = this.scale = k;
  }
  idle() {
    if (this.busy || calm.matches || document.hidden || !this.at) return;
    const n = Math.random(), act = ["look", "peck", "preen", "stretch", "step"][n < 0.34 ? 0 : n < 0.56 ? 1 : n < 0.72 ? 2 : n < 0.84 ? 3 : n < 0.93 ? 4 : 9];
    if (!act) return;
    if (act === "step") setTimeout(() => this.busy || this.bird.classList.toggle("left"), 190); // turns round in a little hop
    this.act(act);
  }
  act(name) { const c = this.bird.classList; c.remove("look", "peck", "preen", "stretch", "step", "land"); void this.bird.offsetWidth; if (name) c.add(name); }
  /** Flies to a roof, `high` metres above the street, and lands with a little hop. */
  go(to, high = 0, free = false) {
    this.free = free; // a statue that stands by itself is drawn larger from afar, so he sits higher too
    cancelAnimationFrame(this.frame);
    const from = this.at && this.marker.getLngLat(), low = this.high; this.at = to; this.hop = 0;
    if (!from || calm.matches) { this.busy = false; this.high = high; this.pose("stand"); this.marker.setLngLat(to).addTo(this.map); this.sit(); return; }
    this.busy = true; this.act(); this.bird.style.rotate = ""; this.bird.classList.toggle("left", to[0] < from.lng); this.pose("fly");
    const start = performance.now(), a = this.map.project(from), b = this.map.project(to), far = Math.min(1, Math.hypot(a.x - b.x, a.y - b.y) / 900), long = 900 + 900 * far, top = 30 + 60 * far, side = to[0] < from.lng ? -1 : 1;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / long)), e = t * t * (3 - 2 * t);
      this.marker.setLngLat([from.lng + (to[0] - from.lng) * e, from.lat + (to[1] - from.lat) * e]); this.high = low + (high - low) * e; this.hop = Math.sin(Math.PI * t) * top; this.sit();
      // he noses up at the start, glides down, and brakes with his chest up just before he lands
      this.bird.style.rotate = `${(side * (t > 0.82 ? -16 * Math.sin((Math.PI * (t - 0.82)) / 0.18) : -13 * Math.cos(Math.PI * Math.min(1, t / 0.82)))).toFixed(1)}deg`; this.bird.classList.toggle("glide", t > 0.5 && t < 0.8);
      if (t < 1) { this.frame = requestAnimationFrame(step); return; }
      this.busy = false; this.hop = 0; this.bird.style.rotate = ""; this.bird.classList.remove("glide"); this.pose("stand"); this.sit(); this.act("land");
    };
    this.frame = requestAnimationFrame(step);
  }
}
