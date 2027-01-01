import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { FIELDS, cleanPlace, compare, inEuOrUk, isSamePlace, similarity } from '../src/rules.js';
import { ICON, LABEL, offerOf } from '../site/js/offers.js';
import { chunks, inZone } from '../site/js/zone.js';
import { CAT } from '../site/js/categories.js';
const seed = JSON.parse(fs.readFileSync('src/seed.json', 'utf8'));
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
test('houses of worship are public landmarks of every faith', () => {
  const holy = seed.filter((p: any) => p.cats.includes('worship'));
  for (const p of holy) expect(p.osm || p.links, `${p.name} is in a public source`).toBeTruthy();
  for (const f of ['cathedral', 'church', 'mosque', 'synagogue', 'temple']) expect(holy.some((p: any) => p.tags.faith === f), f).toBe(true);
  for (const p of seed.filter((p: any) => !p.cats.includes('worship') && !p.added && !p.osm)) expect(p.name).not.toMatch(/synago|shul\b|yeshiv|jeshiv|moskee|mosque|masjid|camii|chass?id|satmar|\bbelz\b|cheider|dropped pin/i);
  for (const c of Object.keys(CAT)) expect(c).not.toMatch(/jew|muslim|ethnic|mosque|synagogue/);
});
test('only real names, and a drawing for every place', () => {
  for (const p of seed) { if (p.lat < 51.38 && p.lng > 2 && p.lng < 5.2) expect(p.name).not.toMatch(/^(atm|parkeerplaats|parking|toilet|wc)$/i); expect(ICON[offerOf(p)], p.name).toBeTruthy(); }
  for (const k of Object.keys(ICON)) expect(LABEL[k], k).toBeTruthy();
});
test('hospitals, police, cash machines, skateparks and many kitchens are there, all from a public source', () => {
  const n = (c: string) => seed.filter((p: any) => p.cats.includes(c)).length;
  for (const [c, min] of [['hospital', 20], ['police', 20], ['atm', 50], ['skatepark', 20], ['marina', 3], ['quarter', 8], ['french', 20], ['japanese', 20], ['african', 5]] as const) expect(n(c), c).toBeGreaterThanOrEqual(min);
});
test('land exists in and around the four cities only, and fades out in chunks', () => {
  const f = chunks().features, at = (x: number, y: number, lng = x + 1e-7, lat = y + 1e-7) => f.find((c: any) => { const [[a, b], , [d, e]] = c.geometry.coordinates[0]; return d - a < 1 && lng >= a && lng < d && lat >= b && lat < e; })!.properties.void;
  for (const [x, y] of [[4.405, 51.2185], [4.479, 51.028], [4.3545, 50.846], [3.7225, 51.05]]) expect(at(x, y)).toBe(0);
  for (const [x, y] of [[4.04, 51.05], [3.5, 51.4], [4.7, 50.7]]) expect(at(x, y)).toBe(1);
  const half = f.filter((c: any) => c.properties.void > 0 && c.properties.void < 1).length; expect(half).toBeGreaterThan(500);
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
