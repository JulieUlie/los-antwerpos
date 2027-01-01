import { QUARTERS, floors, quarterAt } from '../site/js/quarters.js';
import { sky, sunHeight } from '../site/js/sun.js';
import { HOMES, choose, person, share } from '../site/js/people.js'; import { MODELS } from '../site/js/models.js';
import { SENSORS } from '../src/sensors.js'; import { busyRoads } from '../src/roads.js'; import { HOURLY } from '../site/js/hourly.js';
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { FIELDS, cleanPlace, compare, inEuOrUk, isSamePlace, similarity } from '../src/rules.js';
import { ICON, LABEL, offerOf } from '../site/js/offers.js';
import { BOUNDS, chunks, farthest, inZone } from '../site/js/zone.js';
import { CAT } from '../site/js/categories.js';
const seed = JSON.parse(fs.readFileSync('src/seed.json', 'utf8')).filter((p: any) => p.status !== 'removed');
const place = (o = {}) => ({ name: 'Kruidvat', cats: ['kruidvat'], lat: 51.2184, lng: 4.4065, address: '', hours: '', website: '', status: 'open', ...o });
const node = (tags: object, o = {}) => ({ type: 'node', id: 1, lat: 51.2184, lon: 4.4065, tags, ...o });

test('only the EU and the UK are allowed', () => {
  for (const [a, b] of [[51.22, 4.4], [53.48, -2.24], [35.9, 14.5], [51.35, 3.28], [28.1, -15.4]]) expect(inEuOrUk(a, b), `${a},${b}`).toBe(true);
  for (const [a, b] of [[47.37, 8.54], [59.91, 10.75], [0, 0], [41.0, 29.0], [40.7, -74], [54.15, -4.5], [43.73, 7.42]]) expect(inEuOrUk(a, b), `${a},${b}`).toBe(false);
});
test('every starting place is valid, unique and in the EU or the UK', () => {
  expect(seed.length).toBeGreaterThan(8000);
  for (const p of seed) expect(cleanPlace(Object.fromEntries(FIELDS.filter((k) => k in p).map((k) => [k, p[k]])), { create: true }).errors, p.name).toEqual([]);
  const byLat = [...seed].sort((a: any, b: any) => a.lat - b.lat); // doubles lie close together
  for (let i = 0; i < byLat.length; i++) for (let j = i + 1; j < byLat.length && byLat[j].lat - byLat[i].lat < 0.005; j++) if (isSamePlace(byLat[i], byLat[j])) throw new Error(`Double: ${byLat[i].name}`);
});
test('houses of worship are public landmarks of every faith; nothing from the private lists is in the starting data', () => {
  const holy = seed.filter((p: any) => p.cats.includes('worship'));
  for (const p of holy) expect(p.osm || p.links, `${p.name} is in a public source`).toBeTruthy();
  for (const f of ['cathedral', 'church', 'mosque', 'synagogue', 'temple']) expect(holy.some((p: any) => p.tags.faith === f), f).toBe(true);
  for (const p of seed.filter((p: any) => !p.cats.includes('worship') && !p.added && !p.osm)) expect(p.name).not.toMatch(/synago|shul\b|yeshiv|jeshiv|moskee|mosque|masjid|camii|chass?id|satmar|\bbelz\b|cheider|dropped pin/i);
  for (const c of Object.keys(CAT)) expect(c).not.toMatch(/jew|muslim|ethnic/);
});
test('only real names, and a drawing for every place', () => {
  for (const p of seed) { if (p.lat < 51.38 && p.lng > 2 && p.lng < 5.2) expect(p.name).not.toMatch(/^(atm|parkeerplaats|parking|toilet|wc)$/i); expect(ICON[offerOf(p)], p.name).toBeTruthy(); }
  for (const k of Object.keys(ICON)) expect(LABEL[k], k).toBeTruthy();
});
test('hospitals, police, cash machines, skateparks and many kitchens are there, all from a public source', () => {
  const n = (c: string) => seed.filter((p: any) => p.cats.includes(c)).length;
  for (const [c, min] of [['hospital', 20], ['police', 20], ['atm', 50], ['skatepark', 20], ['marina', 3], ['quarter', 8], ['french', 20], ['japanese', 20], ['african', 5]] as const) expect(n(c), c).toBeGreaterThanOrEqual(min);
});
test('land pales in chunks outside the four cities, and the furthest zoom still fills any browser', () => {
  const f = chunks().features, at = (x: number, y: number, lng = x + 1e-7, lat = y + 1e-7) => f.find((c: any) => { const [[a, b], , [d, e]] = c.geometry.coordinates[0]; return d - a < 1 && lng >= a && lng < d && lat >= b && lat < e; })!.properties.void;
  for (const [x, y] of [[4.405, 51.2185], [4.479, 51.028], [4.3545, 50.846], [3.7225, 51.05]]) expect(at(x, y)).toBe(0);
  for (const [x, y] of [[4.04, 51.05], [3.5, 51.4], [4.7, 50.7]]) expect(at(x, y)).toBe(0.5);
  const half = f.filter((c: any) => c.properties.void > 0 && c.properties.void < 0.5).length; expect(half).toBeGreaterThan(500);
  for (const [w, h] of [[375, 667], [1440, 860], [3440, 1300], [1080, 1920]]) { const span = (360 * w) / (512 * 2 ** farthest(w, h)); expect(span).toBeLessThanOrEqual(BOUNDS[1][0] - BOUNDS[0][0] + 1e-9); }
  for (const p of seed.filter(inZone)) expect(at(p.lng, p.lat), p.name).toBe(0);
});
test('bad input is refused with a reason', () => {
  expect(cleanPlace({ name: 'x', cats: ['nope'], lat: 51.2, lng: 4.4 }).errors[0]).toContain('Unknown category');
  expect(cleanPlace({ name: 'x', cats: ['constructor'] }).errors[0]).toContain('Unknown category');
  expect(cleanPlace({ website: 'javascript:alert(1)' }).errors).toHaveLength(1);
  expect(cleanPlace({ lat: 47.37, lng: 8.54 }).errors[0]).toContain('outside the EU');
  expect(cleanPlace({ name: 'x' }, { create: true }).errors.length).toBeGreaterThan(0);
});
test('a missing object never means closed', () => expect(compare(place(), [])).toMatchObject({ result: 'unverified', suggestions: [] }));
test('a longer branch name is the same shop, another shop is not', () => {
  expect(similarity('Kruidvat', 'Kruidvat Antwerpen Meir')).toBe(0.9);
  expect(compare(place(), [node({ name: 'Kruidvat Meir', shop: 'chemist' })]).suggestions).toEqual([]);
  expect(compare(place(), [node({ name: 'Etos', shop: 'chemist' })]).result).toBe('unverified');
});
test('suggests closed, moved and missing details', () => {
  expect(compare(place(), [node({ name: 'Kruidvat', 'disused:shop': 'chemist' })]).suggestions[0].set).toEqual({ status: 'closed' });
  expect(compare(place(), [node({ name: 'Kruidvat', shop: 'chemist' }, { lat: 51.21895 })]).suggestions[0].kind).toBe('moved');
  expect(compare(place(), [node({ name: 'Kruidvat', shop: 'chemist', website: 'javascript:1', opening_hours: 'Mo-Sa 9-18' })]).suggestions.map((s) => s.kind)).toEqual(['hours']);
});
test('a live shop wins from an old one with the same name', () => expect(compare(place(), [node({ name: 'Kruidvat', 'disused:shop': 'chemist' }), node({ name: 'Kruidvat', shop: 'chemist' }, { id: 2 })]).suggestions).toEqual([]));
test('road sensors become a share of a full road; too few answers give nothing', () => {
  const one = (id: number, n: number, bad = 0) => `<meetpunt beschrijvende_id="x" unieke_id="${id}"><defect>${bad}</defect><meetdata klasse_id="1"><verkeersintensiteit>9</verkeersintensiteit></meetdata><meetdata klasse_id="2"><verkeersintensiteit>${n}</verkeersintensiteit></meetdata></meetpunt>`;
  expect(busyRoads(SENSORS.map((id) => one(id, 10)).join(''))).toBe(0.5); expect(busyRoads(SENSORS.map((id) => one(id, 90)).join(''))).toBe(1); expect(busyRoads(SENSORS.map((id) => one(id, 10, 1)).join(''))).toBe(null); expect(busyRoads('')).toBe(null);
});
test('the counts cover every hour of a weekday, a Saturday and a Sunday', () => { for (const k of ['bike', 'walk'] as const) { expect(HOURLY[k].map((d: number[]) => d.length)).toEqual([24, 24, 24]); expect(Math.max(...HOURLY[k].flat())).toBe(1); } });
test('who has a home quarter spends at least 85% of the time there, and does go out', () => {
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, step = 0.1, KX = 70, KY = 111.2; // a city of streets of 100 metres
  for (const h of HOMES) {
    let inside = 0, all = 0; for (let x = -6; x <= 6; x += 0.05) for (let y = -6; y <= 6; y += 0.05) { const s = share(h, [h.at[0] + x / KX, h.at[1] + y / KY]); all += s; if (Math.hypot(x, y) <= h.km) inside += s; } expect(inside / all, `${h.id}: where they start`).toBeGreaterThanOrEqual(0.85);
    let home = 0, out = 0, trips = 0, was = true; for (let n = 0; n < 40; n++) { let x = 0, y = 0; for (let i = 0; i < 3000; i++) { const to = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a * step, y + b * step]), i2 = choose(h, [h.at[0] + x / KX, h.at[1] + y / KY], to.map(([a, b]) => [h.at[0] + a / KX, h.at[1] + b / KY]), random); if (i2 >= 0) [x, y] = to[i2]; const at = Math.hypot(x, y) <= h.km; at ? home++ : out++; if (was && !at) trips++; was = at; } }
    expect(home / (home + out), `${h.id}: where they walk`).toBeGreaterThanOrEqual(0.85); expect(trips, `${h.id}: trips out`).toBeGreaterThan(20); console.log(h.id, Math.round((inside / all) * 100), Math.round((home / (home + out)) * 100), trips);
  }
  const who = (at: number[]) => { const n: Record<string, number> = {}; for (let i = 0; i < 4000; i++) { const p = person(at, [], random); n[p.name] = (n[p.name] || 0) + 1; } return n; };
  const there = who(HOMES[0].at); expect((there.coat + there.longskirt) / 4000).toBeGreaterThan(0.4); expect(Object.keys(there).length, 'a mix, also there').toBeGreaterThan(9); const ghent = who([3.7225, 51.053]); expect(ghent.coat || 0).toBe(0);
  for (const n of new Set([...HOMES.flatMap((h) => h.who), ...Object.keys(there)])) expect(MODELS.some((m: any) => m[0] === n), n).toBe(true);
});
test('the sun sets in the game when it sets outside', () => {
  const at = (s: string) => Date.parse(s), sunset = (from: string) => { let t = at(from); while (sunHeight(t) > -0.833) t += 20000; return t; };
  for (const [noon, real] of [['2027-01-01T12:00Z', '2027-01-01T15:48Z'], ['2027-03-20T12:00Z', '2027-03-20T17:57Z'], ['2027-06-21T12:00Z', '2027-06-21T20:00Z'], ['2027-10-15T12:00Z', '2027-10-15T16:48Z']]) expect(Math.abs(sunset(noon) - at(real)), noon).toBeLessThan(5 * 60000);
  expect(sky(at('2027-06-21T12:00Z'))).toEqual({ night: 0, glow: 0 }); expect(sky(at('2027-01-01T15:45Z')).night).toBe(0); expect(sky(at('2027-01-01T16:10Z')).night).toBeGreaterThan(0); expect(sky(at('2027-01-01T18:00Z'))).toEqual({ night: 1, glow: 0 });
});
test('quarters have a floor in a colour that differs from their neighbours, and no label about belief', () => {
  const f = floors().features; expect(f).toHaveLength(QUARTERS.length * 3); const mid = (q: any) => q.line[q.line.length >> 1];
  for (const q of QUARTERS) { expect(quarterAt(mid(q))?.id, q.id).toBe(q.id); for (const o of QUARTERS) if (o !== q && Math.hypot((mid(q)[0] - mid(o)[0]) * 70, (mid(q)[1] - mid(o)[1]) * 111.2) < 1.3) expect(o.colour, q.id + ' ' + o.id).not.toBe(q.colour); }
  expect(JSON.stringify(QUARTERS)).not.toMatch(/moslim|muslim|christ|pakistan|mostly|grotendeels/i);
});
