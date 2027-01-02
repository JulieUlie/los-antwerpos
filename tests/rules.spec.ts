import { readFileSync } from "node:fs";
import { QUARTERS, floors, quarterAt } from '../site/js/quarters.js';
import { net } from '../site/js/streets.js'; import { AGENT, trips } from '../src/ritten.js';
import { sky, sunHeight } from '../site/js/sun.js';
import { HOMES, choose, dress, person, share } from '../site/js/people.js'; import { ground, mixAt, read, wijkAt } from '../site/js/wijken.js'; import { GROUPS, NATIONS, flag } from '../site/js/nations.js'; import { MODELS, PEOPLE } from '../site/js/models.js';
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
  for (const n of new Set([...HOMES.flatMap((h) => h.who), ...Object.keys(there)])) expect(PEOPLE.some((m: any) => m[0] === n), n).toBe(true);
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
const all = read(JSON.parse(fs.readFileSync('site/wijken.json', 'utf8')));
test('the official neighbourhoods: real places, colours that differ from the neighbours, official shares', () => {
  expect(all.length).toBeGreaterThan(190); for (const c of ['antwerp', 'brussels', 'ghent']) expect(all.filter((w: any) => w.c === c).length, c).toBeGreaterThan(20);
  for (const [name, at] of [['Kiel', [4.383, 51.1885]], ['Stuivenberg', [4.4285, 51.2275]], ['Sint-Andries', [4.3955, 51.2145]], ['Rabot - Blaisantvest', [3.7125, 51.0625]], ['Ledeberg', [3.744, 51.038]], ['Marollen', [4.347, 50.8365]]] as any) expect(wijkAt(at)?.n, name).toBe(name);
  expect(wijkAt([4.478, 51.028]), 'no figures per neighbourhood in Mechelen').toBeUndefined(); expect(mixAt([4.478, 51.028]).BE).toBeGreaterThan(5); expect(mixAt([4.6, 51.1])).toBe(null);
  for (const w of all as any[]) { const s = Object.values(w.m).reduce((a: any, b: any) => a + b, 0) as number; expect(s, w.n).toBeGreaterThan(4); expect(s, w.n).toBeLessThan(100.6); for (const c in w.m) expect(NATIONS[c as 'BE'] || GROUPS[c as 'NAF'], c).toBeTruthy(); }
  // step over every border: another neighbourhood, another colour
  const DX = 0.025 / 70, DY = 0.025 / 111.2; let borders = 0; for (let x = 4.3; x < 4.5; x += DX * 3) for (let y = 51.15; y < 51.27; y += DY * 9) { const a = wijkAt([x, y]), b = wijkAt([x + DX, y]); if (a && b && a !== b) { borders++; expect(a.h, `${a.n} ${b.n}`).not.toBe(b.h); } } expect(borders).toBeGreaterThan(100);
  const f = ground().features; expect(f).toHaveLength(all.length * 2); expect(JSON.stringify(NATIONS) + JSON.stringify(GROUPS)).not.toMatch(/moslim|muslim|islam|christ|jood|jew/i);
});
test('every country has several figures, with its own colours and mixed faces, as many as the figures say', () => {
  let seed = 11; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const c in NATIONS) { const l = Array.from({ length: 300 }, () => dress(c, random)); expect(new Set(l.map((p: any) => p.name)).size, c).toBe(5); expect(new Set(l.map((p: any) => p.skin)).size, c).toBeGreaterThan(2); expect(new Set(l.map((p: any) => p.hair)).size, c).toBeGreaterThan(1); for (const p of l as any[]) { for (const k of ['one', 'two', 'three', 'skin', 'hair']) expect(p[k], c).toMatch(/^#[0-9a-f]{6}$/); expect(PEOPLE.some((m: any) => m[0] === p.name)).toBe(true); } if (NATIONS[c as 'BE'].flag) expect(flag(c)).toContain('<svg'); }
  const at = [4.383, 51.1885], n: Record<string, number> = {}; for (let i = 0; i < 6000; i++) { const p: any = person(at, [], random, mixAt(at)); if (p.land) n[p.land] = (n[p.land] || 0) + 1; } // Kiel
  expect(Object.keys(n).length).toBeGreaterThan(12); expect(n.MA).toBeGreaterThan(n.TR); expect(n.TR).toBeGreaterThan(n.AF); expect(n.AF).toBeGreaterThan(n.PL); for (const c in n) expect(n[c], c).toBeGreaterThan(20);
});
test('loose streets become one net: crossings, ends against a street, and a way to everywhere', () => {
  const n = net([{ line: [[0, 0], [100, 0], [200, 0]] }, { line: [[100, 0], [100, 120]] }, { line: [[150, 90], [150, 1]] }, { line: [[900, 900], [930, 900]] }]); // the last one leads nowhere
  expect(n.roads.length).toBe(5); const from = n.nearest([100, 110])!, to = n.nearest([150, 80])!; expect(n.path(from.r, from.pos, 0, to.r)!.length).toBe(3); expect(n.next(from.r, -1).length).toBe(2);
  const one = net([{ line: [[0, 0], [200, 0]], one: true }, { line: [[200, 0], [200, 200]] }]), a = one.nearest([100, 0])!, b = one.nearest([200, 100])!; expect(one.path(b.r, 100, 0, a.r, true), 'against a one-way street').toBe(null); expect(one.path(a.r, 100, 1, b.r, true)).toBeTruthy();
});
test('the timetable keeps trams and buses, their delay and nothing else', () => {
  const t = Date.UTC(2027, 0, 2, 10), iso = (s: number) => new Date(t + s * 1000).toISOString(), leg = (mode: string, a: number, b: number, plan: number) => ({ mode, trips: [{ tripId: 'x-delijn-' + mode, routeShortName: '7' }], routeColor: '123456', realTime: true, from: { lon: 4.4, lat: 51.2 }, to: { lon: 4.41, lat: 51.21 }, departure: iso(a), arrival: iso(b), scheduledArrival: iso(plan), polyline: 'abc' });
  const r = trips([leg('TRAM', 60, 120, 0), leg('TRAM', 0, 60, 0), leg('AIRPLANE', 0, 60, 0)], t); expect(r.trips.length).toBe(1); expect(r.trips[0].slice(1, 6)).toEqual([1, '7', 2, '#123456', 0]); expect(r.trips[0][6]).toEqual([4.4, 51.2, 0, 0, 4.4, 51.2, 60, 60, 4.41, 51.21, 120, 120]); expect(AGENT).not.toContain('@');
});
test('a visit does not read the store: the list is a fixed file that equals the starting data', () => {
  const d = JSON.parse(fs.readFileSync('site/places.json', 'utf8')), s = JSON.parse(fs.readFileSync('src/seed.json', 'utf8')); expect(d.places.length).toBe(s.filter((x: any) => x.status !== 'removed').length); for (const p of d.places) expect(p.name).toBe(s[p.id - 1].name);
});
test('the Chinatown gate is a model with two lions, not a block of offices', () => {
  const names = MODELS.map((m: any) => m[0]), gate = names.indexOf('gate'), lion = names.indexOf('lion'); expect(gate).toBeGreaterThan(0); expect(lion).toBe(gate + 1);
  const seedPlace = JSON.parse(fs.readFileSync('src/seed.json', 'utf8')).at(-1); expect(seedPlace.name).toBe('Pagodepoort'); expect(seedPlace.cats).toEqual(['monument']);
});

test('every statue in and around Antwerp has a shape of its own', async () => {
  const { bake, carve } = await import('../site/js/beelden.js'), list = JSON.parse(readFileSync('site/beelden.json', 'utf8')); expect(list.length).toBeGreaterThan(700);
  expect(new Set(list.map((s: any) => s[0])).size).toBe(list.length); const shapes = new Set<string>(), bad: string[] = [];
  for (const [recipe, high] of list) { const [parts, h] = carve(recipe); if (parts.length < 6 || Math.abs(h - high) > 0.2) bad.push(recipe); shapes.add(Buffer.from(bake(recipe).data).toString('base64')); } expect(bad).toEqual([]); expect(shapes.size).toBe(list.length);
});
test('markets: only with opening hours the map can read, and with stalls', () => {
  const list = JSON.parse(readFileSync('site/markten.json', 'utf8')); expect(list.length).toBeGreaterThan(20); for (const [hours, stalls] of list) { expect(typeof hours).toBe('string'); expect(stalls.length).toBeGreaterThan(0); }
});
test('no shares of where people come from in the interface', () => {
  for (const f of ['site/js/app.js', 'site/js/i18n.js', 'site/js/wijken.js', 'site/index.html', 'site/style.css']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/class(Name)?[=:]\s*["'`][^"'`]*\broots\b/);
});

test('the ferries sail their own route and never jump', async () => {
  const { routes, sail } = await import('../site/js/boats.js'), l = routes(JSON.parse(readFileSync('site/veren.json', 'utf8'))); expect(l.some((r: any) => /Sint-Anna/.test(r.name))).toBe(true); expect(l.some((r: any) => /Waterbus/.test(r.name))).toBe(true);
  const jumps: string[] = []; for (const r of l) { let was = sail(r, 1000); for (let t = 1001; t < 2200; t++) { const now = sail(r, t); now.forEach((b: any, i: number) => { if (Math.hypot((b.lng - was[i].lng) * 70000, (b.lat - was[i].lat) * 111320) > 20) jumps.push(`${r.name} ${t}`); }); was = now; } } expect(jumps).toEqual([]);
});
