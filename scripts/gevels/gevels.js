// The printed fronts, one per building style (numbers as in scripts/open-data/stijl.mjs). A print is 128 x 128: four bays of 3 m, four floors of 3 m.
// A wall may start and end at any bay and any floor, so each square of 32 x 32 is whole: nothing crosses its edge except lines that run all along the wall.
// Styles differ by form and a little by tone. Blue houses never get yellow, also not behind the glass; gold is for a house with a place.
/** New inks and their partners by day: add them to LIGHT in mapstyle.js. */
export const LIGHT_FRONTS = { "#4a6084": "#bcc4c8", "#3d4c6c": "#a6aeba", "#4c5f80": "#b2bac4", "#5f7392": "#bfc4c4", "#33475f": "#9eabb5", "#2b4566": "#7f97ab", "#7386a3": "#d2d7d6", "#30456a": "#98a5b2", "#283a50": "#8e9ba7", "#c3cfdc": "#f6efdd" };
const PAPER = "#f6ead2", STONE = "#9fb0c6", PALE = "#c3cfdc", EDGE = "#30456a", GLASS = "#1b2b45", TEAL = "#2c7382", GREEN = "#4b8a63";
/** Which print: style number -> wall, ground floor, and the wall when the house is gold. */
export const WALL = ["p-wall", "p-wall-1", "p-wall-2", "p-wall-3", "p-wall-4", "p-wall-5", "p-wall-6", "p-wall-7", "p-wall-8", "p-wall-9", "p-wall-10"];
export const PLINTH = ["p-plint", "p-plint-1", "p-plint-1", "p-plint-1", "p-plint-3", "p-plint-4", "p-plint-5", "p-plint-6", "p-plint-6", "p-plint-5", "p-plint-3"], SHOP = "p-plint-2";
export const GOLD = ["p-wall-gold", "p-wall-gold-1", "p-wall-gold", "p-wall-gold", "p-wall-gold-2", "p-wall-gold-2", "p-wall-gold-2", "p-wall-gold", "p-wall-gold-1", "p-wall-gold", "p-wall-gold-2"];

/** Draws one print into x (2d context, 128 x 128). k = ink -> ink of this theme and this hour, night = 0..1. False: not one of ours. */
export function front(name, x, k, night = 0) {
  if (!/^p-(wall(-gold(-[12])?)?|wall-\d+|plint(-\d)?)$/.test(name)) return false; // such as the old p-wall-tower
  const gold = name.startsWith("p-wall-gold"), n = gold ? [2, 1, 10][+name.slice(12) || 0] : +(/-(\d+)$/.exec(name)?.[1] || 0), ink = (c) => (x.fillStyle = k(c)), box = (a, b, c, d) => x.fillRect(a, b, c, d);
  const shape = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); }, arch = (a, b, c, d, r = c / 2) => { x.beginPath(); x.moveTo(a, b + d); x.lineTo(a, b + r); x.ellipse(a + c / 2, b + r, c / 2, r, 0, Math.PI, 2 * Math.PI); x.lineTo(a + c, b + d); x.fill(); }, lancet = (a, b, c, d) => { x.beginPath(); x.moveTo(a, b + d); x.lineTo(a, b + c * 0.9); x.quadraticCurveTo(a, b + c * 0.3, a + c / 2, b); x.quadraticCurveTo(a + c, b + c * 0.3, a + c, b + c * 0.9); x.lineTo(a + c, b + d); x.fill(); };
  const bays = (f) => { for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) f(q * 32, r * 32, q, r); };
  const lit = (q, r) => (r * 5 + q * 3 + n * 2) % 7 === 0 || (night > 0.3 && (r * 3 + q * 7 + n) % 9 === 1) || (night > 0.7 && (r * 7 + q * 2 + n) % 11 === 3);
  const glass = (q, r) => { if (lit(q, r)) x.fillStyle = gold ? (night > 0.3 ? "#ffc857" : "#f2b134") : night > 0.3 ? "#b9d3e2" : k("#6c86a8"); else ink(GLASS); };
  const trim = gold ? "#c9a25c" : STONE, band = gold ? "#e3cf9f" : EDGE, wall = (c) => { ink(gold ? PAPER : c); box(0, 0, 128, 128); };

  if (name.startsWith("p-wall")) { if (!gold && n > 10) return false; [
    () => { // between the wars: brick, a wide window in three parts with small lights on top, a band of brick
      wall("#3a5072"); bays((X, Y, q, r) => { ink(EDGE); box(X, Y + 5, 32, 1.5); for (const [a, b] of [[1, 10], [25, 15], [2, 20], [26, 25], [3, 29], [20, 29]]) box(X + a, Y + b, 5, 1.3);
        ink(STONE); box(X + 6, Y + 7, 20, 18); box(X + 4, Y + 25, 24, 2); glass(q, r); box(X + 7.5, Y + 8.5, 17, 15); ink(STONE); box(X + 7.5, Y + 13, 17, 1.3); box(X + 12.5, Y + 8.5, 1.3, 15); box(X + 18.2, Y + 8.5, 1.3, 15); });
    },
    () => { // medieval and renaissance: layers of stone in the brick, windows with a stone cross
      wall("#3d4c6c"); bays((X, Y, q, r) => { ink(gold ? "#e3cf9f" : "#7386a3"); for (const b of [3, 13, 23]) box(X, Y + b, 32, 2); ink(trim); box(X + 7, Y + 4, 18, 23); box(X + 5, Y + 27, 22, 2); glass(q, r); box(X + 9, Y + 6, 14, 20); ink(trim); box(X + 15, Y + 6, 2, 20); box(X + 9, Y + 13, 14, 2); if (!lit(q, r)) { ink(gold ? "#e3cf9f" : EDGE); for (const a of [12, 19.3]) box(X + a, Y + 15, 0.9, 11); } });
    },
    () => { // plastered town house, 18th and 19th century: smooth and pale, tall windows with a frame and a small cornice, a moulding on every floor
      wall("#4a6084"); bays((X, Y, q, r) => { ink(band); box(X, Y + 30.5, 32, 1.5); ink(trim); box(X, Y + 29, 32, 1.5); ink(gold ? trim : PALE); box(X + 8, Y + 6, 16, 22); box(X + 6, Y + 3, 20, 2); glass(q, r); box(X + 10, Y + 8, 12, 19); ink(gold ? trim : PALE); box(X + 15.3, Y + 8, 1.4, 19); box(X + 10, Y + 13, 12, 1.4); if (r === 3) { ink(band); for (let e = 0; e < 7; e++) box(X + 7.5 + e * 2.7, Y + 21, 1.2, 7); box(X + 6.5, Y + 20, 19, 1.4); } });
    },
    () => { // belle époque and art nouveau: round windows, an arch of light and dark stones, bands of glazed brick, a bow of iron at every other window
      wall("#40587c"); bays((X, Y, q, r) => { ink("#7386a3"); box(X, Y + 12, 32, 1.6); ink(EDGE); box(X, Y + 15, 32, 1.6); box(X, Y + 30, 32, 2); ink(PALE); arch(X + 6.5, Y + 2, 19, 25); ink(EDGE); for (const t of [0.3, 0.9, 1.57, 2.24, 2.84]) { const s = Math.sin(t), c = -Math.cos(t); shape([X + 16 + c * 7, Y + 11.5 - s * 7], [X + 16 + c * 9.7 - s, Y + 11.5 - s * 9.7 - c], [X + 16 + c * 9.7 + s, Y + 11.5 - s * 9.7 + c]); }
        glass(q, r); arch(X + 9, Y + 4.5, 14, 22); ink(PALE); box(X + 9, Y + 12, 14, 1.4); box(X + 15.3, Y + 12, 1.4, 14.5); if (q % 2) { x.strokeStyle = k(EDGE); x.lineWidth = 1.3; for (const a of [8, 13, 18]) { x.beginPath(); x.arc(X + a + 3, Y + 24, 2.6, 0, 7); x.stroke(); } ink(EDGE); box(X + 5, Y + 20, 22, 1.5); box(X + 5, Y + 27, 22, 2); } else { ink(STONE); box(X + 6, Y + 26.5, 20, 2); } });
    },
    () => { // flats after the war: a slab on every floor, wide windows and a balcony, turn by turn
      wall("#4c5f80"); bays((X, Y, q, r) => { ink(STONE); box(X, Y + 30, 32, 2); ink(EDGE); box(X, Y, 32, 1.3); if (q % 2) { ink(GLASS); box(X + 2, Y + 3, 28, 25); glass(q, r); box(X + 4, Y + 5, 11, 23); ink(STONE); box(X + 15, Y + 5, 1.5, 23); box(X + 1, Y + 17, 30, 1.6); ink("#7386a3"); box(X + 2, Y + 18.6, 28, 11.4); ink(EDGE); for (const a of [9, 16, 23]) box(X + a, Y + 19, 1, 11); } else { ink(STONE); box(X + 3, Y + 6, 26, 17); glass(q, r); box(X + 4.5, Y + 7.5, 23, 14); ink(STONE); box(X + 19, Y + 7.5, 1.5, 14); ink(EDGE); box(X + 3, Y + 24, 26, 1.5); } });
    },
    () => { // offices: glass from side to side, thin posts, a closed strip at every floor
      wall("#55688a"); bays((X, Y, q, r) => { ink("#2b4566"); box(X, Y + 3, 32, 20); for (const a of [0, 1]) { glass(q + a * 2, r + a); if (lit(q + a * 2, r + a)) box(X + a * 16, Y + 3, 16, 20); } ink(GLASS); box(X, Y + 23, 32, 1.5); ink(STONE); box(X, Y + 3, 1.6, 20); box(X + 16, Y + 3, 1.2, 20); ink("#4c5f80"); box(X, Y + 27.5, 32, 1.2); });
    },
    () => { // works and warehouses: ribbed sheets, now and then a strip of glass high up
      wall("#465c7e"); ink(EDGE); for (let a = 2; a < 128; a += 4) box(a, 0, 1.2, 128); bays((X, Y, q, r) => { ink(EDGE); box(X, Y + 30.5, 32, 1.5); if ((q + r) % 2) return; ink(STONE); box(X + 3, Y + 4, 26, 10); glass(q, r); box(X + 4.5, Y + 5.5, 23, 7); ink(STONE); box(X + 12, Y + 5.5, 1.2, 7); box(X + 19.5, Y + 5.5, 1.2, 7); });
    },
    () => { // schools and public buildings: brick piers, a large window full of bars in every bay
      wall("#354a6a"); bays((X, Y, q, r) => { ink("#4c5f80"); box(X, Y, 2, 32); box(X + 30, Y, 2, 32); ink(STONE); box(X + 3.5, Y + 3, 25, 23); box(X + 2, Y + 26, 28, 2.5); glass(q, r); box(X + 5, Y + 4.5, 22, 21); ink(STONE); for (const a of [10, 15.4, 20.8]) box(X + a, Y + 4.5, 1.2, 21); box(X + 5, Y + 10.5, 22, 1.6); box(X + 5, Y + 18, 22, 1.2); });
    },
    () => { // houses of worship and other stone: blocks, a pointed window between buttresses
      wall("#5f7392"); bays((X, Y, q, r) => { ink("#4c5f80"); box(X, Y + 7, 32, 1); box(X, Y + 15, 32, 1); box(X, Y + 23, 32, 1); box(X, Y + 31, 32, 1); for (const [a, b] of [[7, 0], [25, 8], [7, 16], [25, 24]]) box(X + a, Y + b, 1, 7); ink(STONE); box(X, Y, 3, 32); ink(PALE); lancet(X + 8.5, Y + 1, 15, 29); glass(q, r); lancet(X + 10.5, Y + 3.5, 11, 25); ink(PALE); box(X + 15.3, Y + 9, 1.4, 19.5); box(X + 10.5, Y + 12, 11, 1.3); });
    },
    () => { // sheds and garages: planks, hardly a window
      wall("#33475f"); ink("#283a50"); for (let b = 7; b < 128; b += 8) box(0, b, 128, 1.2); bays((X, Y, q, r) => { if ((q + r) % 4) return; ink(STONE); box(X + 10, Y + 8, 12, 10); glass(q, r); box(X + 11.5, Y + 9.5, 9, 7); });
    },
    () => { // houses after 1950: low wide windows with a box for the shutter, smooth wall
      wall("#465c7e"); bays((X, Y, q, r) => { ink(band); box(X, Y + 30.5, 32, 1.5); ink(gold ? "#e3cf9f" : "#7386a3"); box(X + 4, Y + 6, 24, 3.5); ink(trim); box(X + 4, Y + 9.5, 24, 14); box(X + 3, Y + 23.5, 26, 2); glass(q, r); box(X + 5.5, Y + 11, 21, 11.5); ink(trim); box(X + 19, Y + 11, 1.4, 11.5); if ((q + r) % 2) { ink("#7386a3"); if (!gold) box(X + 5.5, Y + 11, 13.5, 4); } });
    },
  ][n](); return true; }

  if (!name.startsWith("p-plint") || n > 6) return false;
  // The ground floor. Two bays next to each other always hold a door, so a narrow house has one too.
  const low = (c) => { ink(c); box(0, 0, 128, 128); bays((X, Y) => { ink(STONE); box(X, Y, 32, 2); ink("#4f688c"); box(X, Y + 28.5, 32, 3.5); }); };
  const door = (X, Y, c, a = 10, w = 12) => { ink(STONE); box(X + a - 1.5, Y + 5, w + 3, 27); ink(c); box(X + a, Y + 11, w, 21); ink(GLASS); box(X + a, Y + 6.5, w, 3.5); ink(STONE); box(X + a + w - 3, Y + 21, 1.6, 2); box(X + a + 2, Y + 15, w - 6, 1.2); };
  const pane = (X, Y, a, b, w, t, bars = [0.5]) => { ink(STONE); box(X + a - 1.5, Y + b - 1.5, w + 3, t + 3); ink(GLASS); box(X + a, Y + b, w, t); ink(STONE); for (const s of bars) box(X + a + w * s - 0.6, Y + b, 1.2, t); }, gate = (X, Y, a, b, w) => { ink(EDGE); box(X + a - 1, Y + b - 1, w + 2, 33 - b); ink("#7386a3"); box(X + a, Y + b, w, 32 - b); ink(EDGE); for (let t = b + 3.5; t < 31; t += 3.5) box(X + a, Y + t, w, 1); }, tint = (q, r) => ((q + r * 2) % 4 < 2 ? TEAL : GREEN);
  [
    () => { low(EDGE); bays((X, Y, q, r) => (q % 2 ? (pane(X, Y, 6, 8, 20, 15, [0.3, 0.7]), ink(STONE), box(X + 3.5, Y + 24.5, 25, 1.8)) : door(X, Y, tint(q, r)))); }, // house: door, window
    () => { low("#3a5072"); bays((X, Y, q, r) => { ink(EDGE); for (const b of [9, 16, 23]) box(X, Y + b, 32, 1); if (q === 2) { ink(STONE); arch(X + 3, Y + 4, 26, 28, 9); ink(TEAL); arch(X + 5, Y + 6, 22, 26, 8); ink(EDGE); box(X + 15.3, Y + 6, 1.4, 26); box(X + 5, Y + 14, 22, 1.2); } else if (q) pane(X, Y, 9, 6, 14, 19, [0.5]); else door(X, Y, GREEN); }); }, // town house: blocks of stone, a door, and one gate for a carriage
    () => { low(EDGE); bays((X, Y, q, r) => { ink(q < 2 ? TEAL : GREEN); box(X, Y + 2, 32, 5); ink(PALE); box(X + 6, Y + 4, 20, 1.3); ink(STONE); box(X + 1.5, Y + 8, 29, 20.5); ink(GLASS); box(X + 3, Y + 9.5, 26, 17); if (q % 2) { ink(STONE); box(X + 17, Y + 9.5, 1.3, 19); ink(q < 2 ? TEAL : GREEN); box(X + 18.3, Y + 9.5, 10.7, 22.5); ink(GLASS); box(X + 20.3, Y + 12, 6.7, 11); } else { ink("#6c86a8"); shape([X + 8, Y + 26.5], [X + 19, Y + 9.5], [X + 23, Y + 9.5], [X + 12, Y + 26.5]); } }); }, // shop: a sign, glass, a door in every other bay
    () => { low("#3a5072"); bays((X, Y, q, r) => (q % 2 ? door(X, Y, tint(q, r), 5, 12) || pane(X, Y, 22, 9, 5, 14, []) : q ? pane(X, Y, 5, 9, 22, 13, [0.6]) : gate(X, Y, 3, 7, 26))); }, // after the war: garage, door, window, door
    () => { low("#55688a"); bays((X, Y, q, r) => { ink("#2b4566"); box(X + 2, Y + 4, 28, 28); ink(STONE); box(X, Y + 2, 2.5, 30); box(X + 2, Y + 11, 28, 1.3); if (q % 2) { box(X + 7, Y + 11, 18, 21); ink(GLASS); box(X + 8.5, Y + 13, 7, 19); box(X + 16.5, Y + 13, 7, 19); } else box(X + 15.5, Y + 4, 1.3, 28); }); }, // office: glass and a wide double door
    () => { ink("#33475f"); box(0, 0, 128, 128); ink("#283a50"); for (let a = 2; a < 128; a += 4) box(a, 0, 1, 128); bays((X, Y, q) => { ink("#4f688c"); box(X, Y + 29, 32, 3); if (q === 1) gate(X, Y, 2.5, 4, 27); else if (q === 3) { ink(STONE); box(X + 10, Y + 9, 12, 23); ink(TEAL); box(X + 11.5, Y + 10.5, 9, 21.5); } }); }, // works, shed: a roller gate, a small door, blind wall between
    () => { low("#4c5f80"); bays((X, Y, q) => { ink(EDGE); for (const b of [9, 16, 23]) box(X, Y + b, 32, 1); if (q === 0) { ink(PALE); arch(X + 4, Y + 3.5, 24, 28.5, 10); ink(TEAL); arch(X + 6.5, Y + 6, 19, 26, 9); ink(EDGE); box(X + 15.3, Y + 6, 1.4, 26); box(X + 6.5, Y + 14, 19, 1.2); } else if (q === 2) pane(X, Y, 8, 8, 16, 15, [0.33, 0.66]); }); }, // school, church: one large door in four bays, much stone
  ][n](); return true;
}
