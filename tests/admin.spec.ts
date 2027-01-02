import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { FIRST, inCats } from './overpass';
import { PASSWORD } from '../playwright.config';
/** All places as a visitor gets them: the fixed list with the changes on top. */
const list = async (q: any) => { const d = await (await q.get('/places.json')).json(), c = await (await q.get('/api/changes')).json(), skip = new Set([...c.gone, ...c.places.map((p: any) => p.id)]); return { places: [...d.places.filter((p: any) => !skip.has(p.id)), ...c.places].sort((a: any, b: any) => a.id - b.id) }; };
test.describe.configure({ mode: 'serial' });
const login = async (page: Page) => { await page.goto('/admin/'); await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Log in' }).click(); await expect(page.getByRole('tablist')).toBeVisible(); };
const apply = async (page: Page) => { await page.getByRole('button', { name: 'Apply' }).click(); await expect(page.locator('#message')).toContainText('Saved'); };

test('everything behind the login is closed without it', async ({ request }) => {
  expect((await request.get('/api/admin/data')).status()).toBe(401);
  for (const p of ['preview', 'apply', 'check', 'batches/1/undo']) expect((await request.post(`/api/admin/${p}`, { data: {} })).status(), p).toBe(401);
  expect((await request.get('/api/admin/data', { headers: { cookie: `la_session=${Date.now() + 1e9}.abc` } })).status()).toBe(401);
  expect((await request.post('/api/login', { data: { password: 'no' } })).status()).toBe(401);
  expect((await request.post('/api/login', { data: { password: PASSWORD }, headers: { origin: 'https://evil.example' } })).status()).toBe(403);
  expect((await request.get('/nope')).status()).toBe(404);
});
test('a batch is previewed, applied and undone', async ({ page, request }) => {
  await login(page); await page.getByRole('tab', { name: /Places/ }).click();
  await page.locator('#f-cat').selectOption('coffeestore'); await expect(page.locator('#p-rows tr').first()).toBeVisible(); await page.getByLabel('Select all shown').last().check(); await expect(page.locator('#picked')).toHaveText(`${inCats('coffeestore')} selected`);
  await page.locator('#b-cat').selectOption('coffeeshop'); await page.getByRole('button', { name: 'Replace all with' }).click();
  await expect(page.locator('#pv-sum')).toContainText(`${inCats('coffeestore')} places change`);
  const n = async () => (await list(request)).places.filter((p: any) => p.cats.includes('coffeestore')).length;
  expect(await n()).toBe(inCats('coffeestore')); await apply(page); expect(await n()).toBe(0);
  await page.getByRole('tab', { name: 'Batches' }).click(); await page.getByRole('button', { name: /^Undo Move/ }).click(); await expect(page.locator('#message')).toContainText('undone'); expect(await n()).toBe(inCats('coffeestore'));
});
test('one bad change stops the whole batch', async ({ page }) => {
  await login(page);
  const r = await page.request.post('/api/admin/apply', { data: { ops: [{ op: 'update', id: 1, set: { name: 'Half done' } }, { op: 'update', id: 2, set: { lat: 47.37, lng: 8.54 } }] } });
  expect(r.status()).toBe(422); expect((await r.json()).error).toContain('outside the EU');
  expect((await list(page.request)).places[0].name).not.toBe('Half done');
});
test('merging keeps one place, and a later change blocks the undo', async ({ page }) => {
  await login(page); const post = async (u: string, data: object) => page.request.post(u, { data });
  const m = await (await post('/api/admin/apply', { label: 'm', ops: [{ op: 'merge', into: 3, ids: [3, 4] }] })).json(); expect(m.changes.length).toBeGreaterThan(0);
  const e = await (await post('/api/admin/apply', { label: 'e', ops: [{ op: 'update', id: 4, set: { status: 'closed' } }] })).json();
  expect((await post(`/api/admin/batches/${m.id}/undo`, {})).status()).toBe(409);
  expect((await post(`/api/admin/batches/${e.id}/undo`, {})).status()).toBe(200); expect((await post(`/api/admin/batches/${m.id}/undo`, {})).status()).toBe(200); expect((await post(`/api/admin/batches/${m.id}/undo`, {})).status()).toBe(409);
});
test('import adds new places and leaves out doubles and places outside the EU and the UK', async ({ page }) => {
  await login(page); await page.getByRole('tab', { name: 'Import' }).click();
  await page.locator('#file').setInputFiles({ name: 'new.csv', mimeType: 'text/csv', buffer: Buffer.from('name,category,lat,lng,address\n"Test, café",Bars,51.2,4.41,"Straat 1, Antwerpen"\nZürich bar,Bars,47.37,8.54,\nFort Breendonk,Forts,51.05611,4.34144,\n') });
  await page.getByRole('button', { name: 'Show what will change' }).first().click();
  await expect(page.locator('#pv-sum')).toContainText('1 place changes'); await expect(page.locator('#pv-skip summary')).toHaveText('2 left out'); await apply(page);
  expect((await list(page.request)).places.some((p: any) => p.name === 'Test, café')).toBe(true);
});
test('the fact check only suggests; the admin decides', async ({ page }) => {
  await login(page); await page.getByRole('button', { name: 'Check 30 places now' }).click();
  await expect(page.locator('#s-rows tr')).toHaveCount(FIRST[0].address ? 2 : 3, { timeout: 30_000 });
  let all = (await list(page.request)).places; const now = (i: number) => all.find((p: any) => p.id === FIRST[i].id);
  expect(now(1).status || 'open').toBe('open'); expect(now(0).address || '').toBe(FIRST[0].address || ''); expect(now(0).hours || '').toBe(FIRST[0].hours || ''); expect(now(0).result || 'confirmed').toBe('confirmed'); expect(now(0).tags.wheelchair).toBe('yes'); expect(now(2).result).toBe('unverified');
  await page.locator('#kind').selectOption('closed'); await page.getByLabel('Select all shown').first().check(); await page.getByRole('button', { name: 'Approve selected' }).click(); await apply(page);
  all = (await list(page.request)).places; expect(now(1).status).toBe('closed');
  await page.getByLabel('Select all shown').first().check(); await page.getByRole('button', { name: 'Refuse selected' }).click(); await apply(page); await expect(page.locator('#s-more')).toHaveText('No suggestions are waiting.');
});
test('no accessibility findings on any tab', async ({ page }) => {
  await login(page); for (const t of await page.getByRole('tab').all()) { await t.click(); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]); }
});
test('ten wrong passwords close the door for a while', async ({ request }) => {
  let last = 0; for (let i = 0; i < 12; i++) last = (await request.post('/api/login', { data: { password: `x${i}` } })).status(); expect(last).toBe(429);
});
