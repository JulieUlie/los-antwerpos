// A stand-in for OpenStreetMap: tests never call the real service.
import http from 'node:http';
import fs from 'node:fs';
import { inZone } from '../site/js/zone.js';
import { PORT } from '../playwright.config';
const seed = JSON.parse(fs.readFileSync('src/seed.json', 'utf8')).map((p: any, i: number) => ({ id: i + 1, ...p })).filter((p: any) => p.status !== 'removed');
/** The places a check looks at first: never checked, in order. The first is found, the second has gone, the third is unknown. */
export const FIRST = [...seed].sort((a: any, b: any) => (a.checkedAt || 0) - (b.checkedAt || 0) || a.id - b.id).slice(0, 3);
export const inCats = (...c: string[]) => seed.filter((p: any) => inZone(p) && p.cats.some((x: string) => c.includes(x))).length;
export default async function () {
  const at = (p: any, id: number, tags: object) => ({ type: 'node', id, lat: p.lat, lon: p.lng, tags: { name: p.name, ...tags } });
  const elements = [
    ...(FIRST.length < 3 ? [] : [at(FIRST[0], 11, { tourism: 'attraction', 'addr:street': 'Meir', 'addr:housenumber': '78', 'addr:postcode': '2000', 'addr:city': 'Antwerpen', opening_hours: 'Mo-Sa 09:30-18:30', wheelchair: 'yes' }),
    at(FIRST[1], 12, { 'disused:shop': 'books' })]),
  ];
  const server = http.createServer((q, r) => { q.resume(); q.on('end', () => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ elements })); }); });
  await new Promise<void>((done) => server.listen(PORT + 1, '127.0.0.1', done));
  return () => new Promise<void>((done) => { server.close(() => done()); server.closeAllConnections(); });
}
