import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import { brussels, parse, readable, state, time } from '../site/js/hours.js';
import { cuisine } from '../site/js/cuisine.js';
import { facts } from '../site/js/offers.js';
const seed = JSON.parse(fs.readFileSync('src/seed.json', 'utf8')).filter((p: any) => p.status !== 'removed'), texts: string[] = [...new Set<string>(seed.filter((p: any) => p.hours).map((p: any) => p.hours))];
/** "open 17:00", "shut 10:00 (2)" with the day number when it is another day, "?" when it cannot be told. Times are Belgian winter time, or summer with +02:00. */
const at = (text: string, when: string) => { const s: any = state(text, brussels(new Date(when + (/[+Z]/.test(when.slice(16)) ? '' : '+01:00')))); return s ? `${s.open ? 'open' : 'shut'}${s.at === undefined ? '' : ` ${time(s.at)}`}${s.later ? ` (${s.day})` : ''}${s.holiday ? ' holiday' : ''}` : '?'; };
// as they stood in the starting data on 1 January 2027
const MAS = 'Tu-Su 09:30-22:00; Jan 01 off; May 01 off; easter +39 days off; Nov 01 off; Dec 02 off';
const VLEESHUIS = 'Th-Su,PH 10:00-17:00; Jan 1 off; May 1 off; Nov 1 off; Dec 25 off; easter +39 days off; easter +1 day 10:00-17:00; easter +50 days 10:00-17:00';
const PLANTIN = 'Tu-Su 10:00-17:00; Jan 01 off; May 01 off; Nov 01 off; Dec 25 off; easter +39 days off';
const MOMU = 'Tu-Su 10:00-18:00; Dec 25 off; Dec 26 off; Jan 01 off; Jan 02 off; Dec 24,31 10:00-14:00; Th 10:00-21:00';
const FOMU = 'Tu-Su 10:00-18:00; Jan 01 off; Jan 02 off; Dec 25 off; Dec 26 off; Dec 24 10:00-14:00; Dec 31 10:00-14:00; easter +1 day 10:00-18:00; Jul 21 10:00-18:00; Nov 02 10:00-18:00';
const MIDDELHEIM = 'Jan-Mar, Oct-Dec: Tu-Su,PH 10:00-17:00; Apr,May,Sep: Tu-Su,PH 10:00-19:00; Jun-Jul: Tu-Su,PH 10:00-21:00; Aug: Tu-Su,PH 10:00-20:00; Mo off; Jan 1 off; May 1 off; Nov 1 off; Dec 25 off; easter +39 days off';
const RUBENS = 'Mo-Tu,Th-Fr 10:00-17:00; Sa-Su 10:00-18:00; Jan 01 off; May 01 off; Dec 25 off', ZOO = 'Jan,Feb,Nov,Dec 10:00-16:45; Mar,Apr,Oct 10:00-17:30; May,Jun,Sep 10:00-18:00; Jul,Aug 10:00-19:00';

test('plain hours: open, closed, after midnight, holidays', () => {
  expect(at('Mo-Fr 09:00-18:00; Sa 10:00-17:00; PH off', '2026-11-10T12:00')).toBe('open 18:00');
  expect(at('Mo-Fr 09:00-18:00; Sa 10:00-17:00; PH off', '2026-11-11T12:00')).toBe('shut 09:00 (4)'); // Armistice Day
  expect(at('Mo-Fr 09:00-18:00', '2026-11-11T12:00')).toBe('open 18:00 holiday');
  expect(at('Mo-Fr 09:00-18:00', '2026-11-10T20:00')).toBe('shut'); // tomorrow is a holiday nobody wrote about
  expect(at('Fr,Sa 20:00-03:00', '2026-11-15T01:30')).toBe('open 03:00');
  expect(at('24/7', '2026-11-11T12:00')).toBe('open'); expect(state('')).toBeNull();
});
test('the big museums: closing days, months, Easter and special dates', () => {
  expect(at(MAS, '2027-01-05T12:00')).toBe('open 22:00'); expect(at(MAS, '2027-01-01T12:00')).toBe('shut 09:30 (6)'); expect(at(MAS, '2027-05-06T12:00+02:00')).toBe('shut 09:30 (5)'); // Ascension Day
  expect(at(RUBENS, '2027-01-06T12:00')).toBe('shut 10:00 (4)'); expect(at(RUBENS, '2026-12-25T12:00')).toBe('shut 10:00 (6)'); expect(at(RUBENS, '2027-01-02T17:30')).toBe('open 18:00');
  expect(at(VLEESHUIS, '2027-03-29T12:00+02:00')).toBe('open 17:00'); expect(at(VLEESHUIS, '2027-05-17T12:00+02:00')).toBe('open 17:00'); expect(at(VLEESHUIS, '2027-03-30T12:00+02:00')).toBe('shut 10:00 (4)'); // Easter Monday, Whit Monday, a Tuesday
  expect(at(PLANTIN, '2027-05-06T12:00+02:00')).toBe('shut 10:00 (5)'); expect(at(PLANTIN, '2027-01-03T16:59')).toBe('open 17:00');
  expect(at(FOMU, '2026-12-31T13:00')).toBe('open 14:00'); expect(at(FOMU, '2027-01-02T12:00')).toBe('shut 10:00 (0)'); expect(at(FOMU, '2027-03-29T12:00+02:00')).toBe('open 18:00');
  expect(at(MOMU, '2027-01-07T20:00')).toBe('open 21:00'); expect(at(MOMU, '2027-01-08T20:00')).toBe('shut 10:00 (6)');
  expect(at(MIDDELHEIM, '2027-06-08T20:00+02:00')).toBe('open 21:00'); expect(at(MIDDELHEIM, '2027-02-09T20:00')).toBe('shut 10:00 (3)'); expect(at(MIDDELHEIM, '2026-11-11T12:00')).toBe('open 17:00'); expect(at(MIDDELHEIM, '2027-06-07T12:00+02:00')).toBe('shut 10:00 (2)');
  expect(at(ZOO, '2027-02-01T16:50')).toBe('shut 10:00 (2)'); expect(at(ZOO, '2027-07-05T16:50+02:00')).toBe('open 19:00');
});
test('rules that contradict each other on a day give no verdict', () => {
  expect(at(MOMU, '2026-12-31T12:00')).toBe('?'); // a Thursday: until 14:00 or until 21:00
  expect(at(MIDDELHEIM, '2027-03-29T12:00+02:00')).toBe('?'); // Easter Monday: open on holidays, closed on Mondays
  expect(at('Mo,Tu,Fr 15:00-18:30; Sa 10:00-16:00; SH Mo-Fr 15:00-18:30; Sa 09:00-13:00; PH off', '2027-01-09T12:00')).toBe('?');
});
test('dates, date ranges, years and the nth weekday', () => {
  const store = 'Mo-Sa 10:00-18:30, Su[1] 12:00-18:00; Su[2-5], PH off';
  expect(at(store, '2026-12-06T13:00')).toBe('open 18:00'); expect(at(store, '2026-12-13T13:00')).toBe('shut 10:00 (1)');
  const last = 'Tu-Fr 12:00-14:00,19:00-21:30; Sa 19:00-21:30; Su[-1] 12:00-14:00'; expect(at(last, '2027-01-31T13:00')).toBe('open 14:00'); expect(at(last, '2027-01-24T13:00')).toBe('shut 12:00 (2)');
  const park = 'Oct 01-Mar 31 08:30-17:00; Apr 01-30 08:30-18:00; May 01-Aug 31 08:30-20:00; Sep 01-30 08:30-19:00'; expect(at(park, '2027-04-15T17:30+02:00')).toBe('open 18:00'); expect(at(park, '2027-01-15T17:30')).toBe('shut 08:30 (6)');
  const winter = 'Tu-Fr 10:00-17:00; Sa-Su 10:00-17:30; Dec 25-Jan 4 off'; expect(at(winter, '2027-01-02T12:00')).toBe('shut 10:00 (2)'); expect(at(winter, '2027-01-05T12:00')).toBe('open 17:00');
  const once = 'Mo-Su 12:00-18:00; 2026 Dec 31 12:00-16:00; 2027 Jan 01 off'; expect(at(once, '2026-12-31T17:00')).toBe('shut 12:00 (6)'); expect(at(once, '2027-12-31T17:00')).toBe('open 18:00');
  expect(at('Mo-Su 10:00-18:00; Jul-Aug off', '2027-07-06T12:00+02:00')).toBe('shut');
});
test('open end, sunset, remarks and school holidays: only what is certain', () => {
  expect(at('Mo-Su 17:00+', '2027-01-05T12:00')).toBe('shut 17:00'); expect(at('Mo-Su 17:00+', '2027-01-05T22:00')).toBe('?'); expect(at('Mo-Sa 17:30-21:30+', '2027-01-05T20:00')).toBe('open'); expect(at('Mo-Sa 17:30-21:30+', '2027-01-05T22:00')).toBe('?');
  expect(at('sunrise-sunset', '2027-06-21T21:30+02:00')).toMatch(/^open (21:5\d|22:0\d)$/); expect(at('sunrise-sunset', '2026-12-21T12:00')).toMatch(/^open 16:3\d$/); expect(at('sunrise-sunset', '2026-12-21T08:00')).toMatch(/^shut 08:4\d$/); // almanac for Brussels: 22:00, 16:38, 08:42
  expect(at('by appointment', '2027-01-05T12:00')).toBe('?'); expect(at('"by appointment"', '2027-01-05T12:00')).toBe('?');
  const some = 'Mo-Th 10:00-12:00 "by appointment", 12:00-18:00; Fr 10:00-12:30 "by appointment", 16:00-18:00; Sa 10:30-18:00'; expect(at(some, '2027-01-05T11:00')).toBe('?'); expect(at(some, '2027-01-05T13:00')).toBe('open 18:00'); expect(at(some, '2027-01-03T13:00')).toBe('shut');
  expect(at('Fr,Sa 11:00-18:00 || "by appointment"', '2027-01-08T12:00')).toBe('open 18:00'); expect(at('Fr,Sa 11:00-18:00 || "by appointment"', '2027-01-05T12:00')).toBe('?');
  expect(at('off "Closed for renovation"', '2027-01-05T12:00')).toBe('shut');
  const school = 'Mo-Fr 07:00-14:00; Sa,Su,PH off; SH Mo-Fr 10:00-14:00'; expect(at(school, '2027-01-12T09:00')).toBe('?'); expect(at(school, '2027-01-12T12:00')).toBe('open 14:00');
  expect(at('Mo-Fr 10:00-00:00; Sa-Su 10:00-22:00; PH open', '2026-11-11T12:00')).toBe('?');
  for (const bad of ['Mo-Fr 9-18', 'Mo-Fr 25:00-26:00x', 'Xx 10:00-12:00', 'Mo-Fr 10:00-12:00; rest']) expect(state(bad), bad).toBeNull();
});
test('nearly every text in the starting data is understood', () => {
  const n = seed.filter((p: any) => p.hours), no = n.filter((p: any) => !parse(p.hours)); expect(no.length / n.length).toBeLessThan(0.012);
  // what is left is a remark in words, or one of a handful of rules too rare to tell; the ticket then says "with exceptions"
  expect(no.filter((p) => !/"|Seizoens/.test(p.hours)).map((p) => p.name).length).toBeLessThanOrEqual(6);
});
test('the readable list: short, in three languages, no codes', () => {
  expect(readable(VLEESHUIS, 'nl')).toEqual(['do-zo, feestdagen 10:00-17:00', '1 jan, 1 mei, Hemelvaart, 1 nov, 25 dec gesloten', 'paasmaandag, pinkstermaandag 10:00-17:00']);
  expect(readable(VLEESHUIS, 'en')).toEqual(['Thu-Sun, holidays 10:00-17:00', '1 Jan, 1 May, Ascension Day, 1 Nov, 25 Dec closed', 'Easter Monday, Whit Monday 10:00-17:00']);
  expect(readable(VLEESHUIS, 'fr')).toEqual(['jeu-dim, jours fériés 10:00-17:00', '1er janv., 1er mai, Ascension, 1er nov., 25 déc. fermé', 'lundi de Pâques, lundi de Pentecôte 10:00-17:00']);
  expect(readable(MOMU)).toEqual(['di, wo, vr-zo 10:00-18:00', 'do 10:00-21:00', '1 jan, 2 jan, 25 dec, 26 dec gesloten', '24 dec, 31 dec 10:00-14:00']);
  expect(readable('Mo 10:00-18:00; Tu 10:00-18:00; We 10:00-18:00; Fr 10:00-18:00; Su off', 'nl')).toEqual(['ma-wo, vr 10:00-18:00', 'zo gesloten']);
  expect(readable('Mo-Sa 10:00-19:00; Su[1] 12:00-18:00; PH off', 'fr')).toEqual(['lun-sam 10:00-19:00', '1er dim du mois 12:00-18:00', 'jours fériés fermé']);
  expect(readable('Mo-Su 17:00+', 'nl')).toEqual(['elke dag vanaf 17:00']); expect(readable('24/7', 'fr')).toEqual(['ouvert jour et nuit']); expect(readable('Fr,Sa 11:00-18:00 || "by appointment"', 'nl')).toEqual(['vr, za 11:00-18:00', 'of op afspraak']);
  const wrong: string[] = [], code = /["§[\]|]|undefined|NaN|\b(PH|SH|easter|off)\b|^\s*$/, english = /\b(Mo|Tu|We|Th|Fr|Sa|Su|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/;
  for (const h of texts) for (const lang of ['nl', 'en', 'fr']) { const l = readable(h, lang); if (!l.length || l.length > 8 || l.some((x) => code.test(x) || (lang !== 'en' && english.test(x)))) wrong.push(`${h} => ${l.join(' / ')}`); }
  expect(wrong).toEqual([]);
});
test('every kitchen used three times or more has a Dutch and a French word', () => {
  const n: Record<string, number> = {}; for (const p of seed) for (const f of facts(p)) n[f] = (n[f] || 0) + 1;
  for (const [w, k] of Object.entries(n)) if (k > 2) for (const lang of ['nl', 'fr', 'en']) expect(cuisine(w, lang), `${w} ${lang}`).toBeTruthy();
  expect(['Italian', 'Friture', 'Sandwich', 'Coffee shop'].map((w) => cuisine(w, 'nl'))).toEqual(['Italiaans', 'Frituur', 'Broodjes', 'Koffiebar']); expect(cuisine('Steak house', 'fr')).toBe('Steakhouse');
  expect([cuisine('Klingon', 'nl'), cuisine('Klingon', 'fr'), cuisine('Klingon', 'en'), cuisine('constructor', 'nl')]).toEqual(['', '', 'Klingon', '']);
});
test('the sources page follows the language and the colours of the map', async ({ page }) => {
  const wrong: string[] = []; page.on('console', (m) => m.type() === 'error' && wrong.push(m.text())); page.on('pageerror', (e) => wrong.push(e.message));
  for (const [lang, theme, h1, tag, back] of [[null, null, 'Bronnen', 'nl-BE', 'rgb(16, 29, 49)'], ['en', 'light', 'Sources', 'en', 'rgb(251, 243, 224)'], ['fr', 'dark', 'Sources', 'fr', 'rgb(16, 29, 49)'], ['nl', 'light', 'Bronnen', 'nl-BE', 'rgb(251, 243, 224)']]) {
    await page.goto('/bronnen'); await page.evaluate(([l, t]) => { localStorage.clear(); if (l) localStorage.setItem('la-lang', l); if (t) localStorage.setItem('la-theme', t); }, [lang, theme]); await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', tag!); await expect(page.locator('h1')).toHaveText(h1!); await expect(page.locator('body')).toHaveCSS('background-color', back!);
    if (lang && lang !== 'nl') await expect(page.locator('main')).not.toContainText(/plekken|kaart|gemaakt|kleuren/i);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  }
  expect(wrong).toEqual([]);
});
test('the sources page is readable in Dutch without JavaScript', async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto('/bronnen'); await expect(p.locator('h1')).toHaveText('Bronnen'); await expect(p.locator('main')).toContainText('Terug naar de kaart'); await c.close(); });
