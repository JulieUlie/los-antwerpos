// Who walks where (Julie, 1 Jan 2027: the people differ per neighbourhood). Made-up figures, all drawn at the same size and pace; a mix everywhere, in other proportions.
// Students near a university, tourists near the sights, travellers with a suitcase near a station, joggers and prams in the parks, and the people of a quarter in that quarter.
// Who has a home quarter spends at least 85% of the time there (Julie), goes out now and then, and comes back.
// The countries people come from follow the official figures per neighbourhood (wijken.js, nations.js).
import { NATIONS } from "./nations.js";
const KX = 70, KY = 111.2; // km per degree
const km = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
/** who: figures; at: middle; km: how far it reaches; share: part of the walkers inside. The places are the quarters on the map, src/seed.json. */
export const HOMES = [
  { id: "antwerp-jewish", who: ["coat", "coat", "longskirt", "longskirt"], at: [4.4215, 51.2103], km: 0.65, share: 0.45 },
  { id: "borgerhout", who: ["scarf"], at: [4.4388, 51.2141], km: 0.55, share: 0.22 },
  { id: "berchem", who: ["scarf"], at: [4.4219, 51.1965], km: 0.35, share: 0.18 },
  { id: "brabantstraat", who: ["scarf"], at: [4.3649, 50.8621], km: 0.4, share: 0.24 },
  { id: "klein-anatolie", who: ["scarf"], at: [4.3716, 50.8608], km: 0.35, share: 0.2 },
  { id: "sleepstraat", who: ["scarf"], at: [3.7273, 51.062], km: 0.3, share: 0.2 },
  { id: "matonge", who: ["print"], at: [4.3642, 50.8371], km: 0.35, share: 0.28 },
];
export const STAY = 0.85, FAR = 0.5; // FAR: km within which most of those outside are found
/** Part of the walkers on this spot that is at home in this quarter. Outside it thins out, so that all those outside together are less than 15%. */
export function share(h, at) { const d = km(h.at, at); if (d <= h.km) return h.share; return ((h.share * h.km ** 2 * ((1 - STAY) / STAY) * 0.7) / (2 * (h.km * FAR + FAR ** 2))) * Math.exp(-(d - h.km) / FAR); }
/** Skin and hair: every country gets a wide piece of both scales, so no two people of one country look alike. */
export const SKIN = ["#f3cdb0", "#e8b595", "#d39a72", "#b97c52", "#8a5a3c", "#5f3d2a"], HAIR = ["#1c1714", "#2e211b", "#4a3328", "#7a4f30", "#c98f4a", "#9c3f24"];
const ROOTS = ["roots1", "roots2", "roots3", "roots4", "roots5"], ORDINARY = 0.35; // part of the walkers that is there for the place (a station, a park, a sight), whoever lives there
/** Somebody in the colours of a country: one of five bodies, the colours in turn, mixed face and hair. */
export function dress(land, random = Math.random) {
  const f = NATIONS[land], c = f.sign ? [...new Set(f.colours), f.sign[1]] : [...new Set(f.colours)], from = random() < 0.35 ? 1 : 0, at = (i) => c[(from + i) % c.length], tone = f.skin[0] + Math.floor(random() * (f.skin[1] - f.skin[0] + 1));
  return { name: ROOTS[(random() * 5) | 0], land, one: at(0), two: at(1), three: at(2), ...face(random, tone) };
}
export function face(random = Math.random, tone = (random() * 6) | 0) { return { skin: SKIN[tone], hair: HAIR[(random() * (tone > 2 ? 2.4 : 6)) | 0] }; }
const EVERYWHERE = { walker: 3, walker2: 3, walker3: 2, walker4: 2, elder: 1.2, pram: 0.7, kid: 0.3, police: 0.12, suit: 0.9, student: 0.5, scarf: 0.35, print: 0.25, runner: 0.25 };
const NEAR = { university: { student: 7 }, library: { student: 2 }, museum: { tourist: 4 }, cathedral: { tourist: 7 }, castle: { tourist: 5 }, monument: { tourist: 2 }, train: { traveller: 6, suit: 2, police: 0.8 }, police: { police: 5 }, hotel: { traveller: 1.5, tourist: 1 }, park: { runner: 3, pram: 2, kid: 1.5, elder: 1 }, garden: { runner: 1, elder: 1 }, play: { pram: 4, kid: 5 }, icecream: { kid: 1.5 }, toys: { kid: 2 }, bank: { suit: 1.5 }, townhall: { suit: 2, tourist: 1 } };
/** A figure for this spot: { name, home } or { name, land, colours }. spots = places around it, with lng, lat and cats; mix = countries by weight (wijken.js). */
export function person(at, spots = [], random = Math.random, lands = null) {
  let dice = random(); for (const h of HOMES) { const s = share(h, at); if (dice < s) return { name: h.who[(random() * h.who.length) | 0], home: h }; dice -= s; }
  if (lands && random() > ORDINARY) { let left = random() * Object.values(lands).reduce((a, b) => a + b, 0); for (const l in lands) if ((left -= lands[l]) <= 0) { if (l !== "BE" || random() < 0.3) return dress(l, random); break; } }
  const mix = { ...EVERYWHERE }; for (const p of spots) if (km([p.lng, p.lat], at) < 0.2) for (const c of p.cats) for (const w in NEAR[c] || {}) mix[w] = Math.min((EVERYWHERE[w] || 0) + NEAR[c][w] * 1.5, (mix[w] || 0) + NEAR[c][w]);
  let left = random() * Object.values(mix).reduce((a, b) => a + b, 0); for (const w in mix) if ((left -= mix[w]) <= 0) return { name: w }; return { name: "walker" };
}
/** Who stays in one spot: { name, at }. Somebody who loiters on the Koningin Astridplein, and one person without a home on the square before a big station. */
export const ASTRID = [4.4209, 51.2183];
const SQUARES = [[4.4206, 51.2177], [4.4823, 51.0181], [4.3566, 50.8459], [3.7107, 51.0366]]; // Antwerp, Mechelen, Brussels, Ghent
export const loiter = (inView) => [...(inView(ASTRID) ? [{ name: "shady", at: ASTRID }] : []), ...SQUARES.filter(inView).map((at) => ({ name: "rough", at }))];
/** Which street next. ends = where each one leads. Those with a home seldom step out of it, and head back once they are out. Returns -1 to turn round. */
export function choose(home, here, ends, random = Math.random) {
  const any = (random() * ends.length) | 0; if (!home) return any; const from = km(home.at, here), far = ends.map((e) => km(home.at, e));
  if (from > home.km) { const back = far.indexOf(Math.min(...far)); return random() < 0.75 ? (far[back] < from ? back : -1) : any; }
  if (far[any] <= home.km || random() < 0.12) return any; const inside = far.map((d, i) => (d <= home.km ? i : -1)).filter((i) => i >= 0); return inside.length ? inside[(random() * inside.length) | 0] : -1;
}
