// Sjarel, the city pigeon and mascot: well fed, proud of his cap, his scarf in the colours of the city and his old race ring.
// Two drawn poses (sitting and flying). He looks down, blinks and flaps with transforms only, so it stays smooth on any device.
const INK = "#14243b";
const p = (d, fill, w = 3) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ink = (d, w = 2, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const BLUE = "#9db4d8", PALE = "#cfdcef", DEEP = "#6f8cb8";
// a tidy round fan of a tail, a full chest
const tail = p("M36 70L6 66C2 67 2 73 5 75L3 78C2 82 5 85 9 84L11 87C14 90 17 90 20 88L42 86z", DEEP) + `<path d="M5 66.500C2 68 2 73 5 75L3 78C2 82 5 85 9 84L11 87C13 89 15 89.500 17 89.300L13 67z" fill="${INK}"/>` + ink("M14 75L36 77M19 84L38 81", 1.8, PALE);
const foot = (x) => `<path d="M${x} 88V104M${x} 104L${x - 8} 109M${x} 104L${x + 10} 109M${x} 104V110" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x} 88V104M${x} 104L${x - 8} 109M${x} 104L${x + 10} 109M${x} 104V110" fill="none" stroke="#f08a4b" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`;
const legs = foot(54) + foot(72) + p("M50 95.500h8v5h-8z", "#f2b134", 1.8);
const body = p("M34 82C30 74 32 62 40 54C47 47 56 44 65 42L102 42C108 56 106 76 92 86C78 95 48 95 34 82z", BLUE, 3.4) + `<path d="M70 58C84 64 97 62 103.500 54C105 68 101 78 91 84C78 91 66 82 66 70C66 65 67 61 70 58z" fill="${PALE}"/>` + ink("M80 72q3 3 6 0M88 78q3 3 6 0M76 80q3 3 6 0M90 68q3 3 6 0", 1.8, DEEP);
const wing = p("M33 70C38 54 56 49 72 57C77 70 67 82 48 83L22 84C20 82 21 79 24 78z", PALE) + `<path d="M50 53.500C54 61 51 73 44 82.500L52 82C59 74 61 63 58 53z" fill="${DEEP}"/><path d="M64 54C68 62 65 73 58 81.300L64 79.500C71 73 73 65 70.500 56.500z" fill="${DEEP}"/>` + ink("M28 78L41 79M33 72L42 73.500", 1.8, DEEP);
const head = p("M68 46C65 26 72 11 88 10C104 9 111 21 109 36C108 41 107 45 105 49C93 58 77 56 68 46z", BLUE, 3.4)
  // the shimmer in the neck: three clean bands
  + `<path d="M69 42C78 52 96 54 107 43L105.500 49C94 58 78 56 68.500 46.500z" fill="#35a294"/><path d="M69.500 38C79 47 96 49 108 39L107 43.500C96 53 79 51.500 69 42.500z" fill="#b07cc0"/>`;
const face = p("M105 27C112 25 120 28 122 32C118 35 112 36 106 35z", "#f6b24c", 2.6) + p("M106 35C111 36 115 35.500 118 34.500C117 40 110 42 105.500 39z", "#e0603f", 2.4) + `<ellipse cx="106.500" cy="27" rx="3.600" ry="2.600" fill="#fffaf0" stroke="${INK}" stroke-width="1.800"/><ellipse cx="86" cy="36.500" rx="5" ry="3" fill="#f39a8e"/>`
  + `<g class="eye"><ellipse cx="95" cy="27" rx="6.800" ry="8" fill="#fff" stroke="${INK}" stroke-width="2.600"/><ellipse cx="96.600" cy="27.500" rx="4.300" ry="5.600" fill="${INK}"/><circle cx="98.300" cy="25" r="1.900" fill="#fff"/><circle cx="95.200" cy="30.300" r="1" fill="#fff"/></g>` + ink("M88 16.500q5-3.500 10-1.500", 2.4) + ink("M102 40q-2 2-4 1.500", 1.8);
const cap = p("M70 20C67 7 79 0 92 1C103 2 109 8 108 16L119 17.500C121 21 113 23.500 104 21.500C92 18.500 80 18.500 70 20z", "#d9482b") + ink("M79 16C79 9 84 4 90 3M90 15.500C90 9 94 4.500 98 3.500M73 11C84 8 98 9 107 12", 1.6, "#f6b7a0") + ink("M71 19.500C82 17 94 17.500 106 21", 2.6) + `<circle cx="91" cy="1.500" r="2.800" fill="#f2b134" stroke="${INK}" stroke-width="1.800"/>`;
const scarf = p("M65 47C76 58 94 60 107 50C109 53 108 57 106 59C94 68 76 66 64 55C62 52 63 49 65 47z", "#fffaf0", 2.8) + `<path d="M73 53.500l7.500 3-1.500 6.500-8-3zM88 57l8-.6.500 6.600-8 .8z" fill="#d9482b"/>` + p("M75 62L70 79L75 77L78 81L82 77L86 79L86 64z", "#fffaf0", 2.6) + `<path d="M73.300 68.500l12.600 1.200-.1 4.600-13.700-1.300z" fill="#d9482b"/>`;
const upper = `<g class="upper">${head}${face}${cap}${scarf}</g>`;
const raised = p("M40 62C26 46 24 24 30 8C33 5 37 7 38 11C39 5 44 3 47 7L49 12C51 7 57 7 59 12L60 18C63 14 68 16 69 21C74 36 78 48 76 60C64 68 48 69 40 62z", PALE) + `<path d="M28 22C40 29 58 31 72 29L74 38C58 41 40 39 28 32z" fill="${DEEP}"/>` + ink("M38 12L43 48M49 13L52 46M60 19L61 48", 1.8, DEEP);
const svg = (k, inner) => `<svg class="pose pose-${k}" viewBox="0 0 124 120" aria-hidden="true">${inner.replace(/(\.\d*?[1-9])0+(?=["\s,LCzMhv])/g, "$1")}</svg>`;
export const PIGEON = svg("stand", legs + tail + body + upper + wing) + svg("fly", ink("M56 90l-14 7M72 90l-14 9", 6.6) + ink("M56 90l-14 7M72 90l-14 9", 3.2, "#f08a4b") + tail + body + upper + `<g class="flap">${raised}</g>`);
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
    const m = this.map, p = (m.getPitch() * Math.PI) / 180, grown = Math.max(0, Math.min(1, (m.getZoom() - 14.7) / 0.9));
    if (p < 0.1 || !grown) { this.marker.setOffset([0, -Math.round(14 + this.hop)]); return; }
    const here = this.marker.getLngLat(), s = m.project(here), c = m.project(m.getCenter()), D = m.getContainer().clientHeight * 1.5, sin = Math.sin(p), cos = Math.cos(p);
    const h = (this.high * grown * 512 * 2 ** m.getZoom()) / (40075016.7 * Math.cos((here.lat * Math.PI) / 180)), up = c.y - s.y, x = s.x - c.x;
    const g = (up * D) / (D * cos - up * sin), w = D + g * sin, w2 = Math.max(D * 0.1, w - h * cos), up2 = (D * (g * cos + h * sin)) / w2, x2 = (x * w) / w2;
    this.marker.setOffset([x2 - x, up - up2 - this.hop + 3]);
  }
  idle() {
    if (this.busy || calm.matches || document.hidden || !this.at) return;
    const n = Math.random(), act = n < 0.35 ? "peck" : n < 0.5 ? null : "nod";
    if (!act) return void this.bird.classList.toggle("left");
    this.bird.classList.remove("peck", "nod"); void this.bird.offsetWidth; this.bird.classList.add(act);
  }
  /** Flies to a roof, `high` metres above the street, and lands with a little hop. */
  go(to, high = 0) {
    cancelAnimationFrame(this.frame);
    const from = this.at && this.marker.getLngLat(), low = this.high; this.at = to; this.hop = 0;
    if (!from || calm.matches) { this.busy = false; this.high = high; this.pose("stand"); this.marker.setLngLat(to).addTo(this.map); this.sit(); return; }
    this.busy = true; this.bird.classList.remove("peck", "nod"); this.bird.classList.toggle("left", to[0] < from.lng); this.pose("fly");
    const start = performance.now(), long = 1300;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / long)), e = t * t * (3 - 2 * t);
      this.marker.setLngLat([from.lng + (to[0] - from.lng) * e, from.lat + (to[1] - from.lat) * e]); this.high = low + (high - low) * e; this.hop = Math.sin(Math.PI * t) * 60; this.sit();
      if (t < 1) { this.frame = requestAnimationFrame(step); return; }
      this.busy = false; this.hop = 0; this.pose("stand"); this.sit(); this.bird.classList.remove("land"); void this.bird.offsetWidth; this.bird.classList.add("land");
    };
    this.frame = requestAnimationFrame(step);
  }
}
