import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { inCats } from './overpass';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('la-lang')) localStorage.setItem('la-lang', 'en'); });
  // no outside calls: an empty tile source is enough, the places come from the app itself
  await page.route('https://tiles.openfreemap.org/**', (r) => r.request().url().endsWith('/planet') ? r.fulfill({ json: { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/t/{z}/{x}/{y}.pbf'], maxzoom: 14 } }) : r.fulfill({ status: 204, body: '' }));
});
const enter = async (page: Page) => { await page.goto('/'); await page.getByRole('button', { name: 'Enter the city' }).click(); await expect(page.locator('#boot')).toBeHidden(); };
const legend = async (page: Page) => { const m = page.getByRole('button', { name: 'Legend' }); if (await m.isVisible()) await m.click(); };

test('title screen, then the map; it stays away on a second visit @phone', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await enter(page); await legend(page);
  await expect(page.locator('#cities small').first()).toHaveText(/^\d[,.\d]{3,}$/);
  await page.reload(); await expect(page.locator('#boot')).toBeHidden(); await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});
test('search, open a ticket and close it @phone', async ({ page }) => {
  await enter(page); await legend(page);
  await page.getByLabel('Search the map').fill('plantin-moretus');
  await page.locator('#results button').first().click();
  await expect(page.getByRole('heading', { name: 'Plantin-Moretus Museum' })).toBeVisible();
  await expect(page.locator('#stamp')).toContainText(/Checked|Not verified/); await expect(page).toHaveURL(/#place-\d+$/);
  await expect(page.locator('.pigeon')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.locator('#ticket')).toBeHidden();
});
test('categories filter together and can be cleared', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: /^Zoos/ }).click(); await expect(page.locator('#count')).toHaveText(`${inCats('zoo')} places`);
  await page.getByRole('button', { name: /^Forts/ }).click(); await expect(page.locator('#count')).toHaveText(`${inCats('zoo', 'fort')} places`);
  await page.getByRole('button', { name: 'Show everything' }).click(); await expect(page.locator('#results')).toBeHidden();
});
test('a shared link opens the place without the title screen @phone', async ({ page }) => { await page.goto('/#place-1'); await expect(page.locator('#boot')).toBeHidden(); await expect(page.locator('#t-name')).toContainText('Wibra'); });
test('every faith has its own drawing and one shared category', async ({ page }) => {
  await enter(page); await page.getByRole('button', { name: /^Worship/ }).click();
  await expect(page.locator('#count')).toHaveText(`${inCats('worship')} places`);
  for (const w of ['Mosque', 'Synagogue', 'Cathedral', 'Temple']) { await page.getByLabel('Search the map').fill(w); await expect(page.locator('#results small').filter({ hasText: w }).first()).toBeVisible(); }
});
test('legend: bold is on the map, light is not at this zoom', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await enter(page);
  const weight = (c: string) => page.locator(`[data-cat=${c}]`).evaluate((n) => getComputedStyle(n).fontWeight);
  await expect.poll(() => weight('museum')).toBe('700');
  for (let i = 0; i < 6; i++) { await page.getByRole('button', { name: 'Zoom out' }).click(); await page.waitForTimeout(350); }
  await expect.poll(() => weight('museum')).toBe('600'); await expect(page.locator('[data-cat=museum] .sr')).toHaveText(', not in view at this zoom');
});
test('the legend fits without scrolling, one line per item @phone', async ({ page }, info) => {
  const sizes = info.project.name === 'phone' ? [[412, 839], [375, 812]] : [[1920, 1080], [1440, 860], [1366, 650]];
  await enter(page); await legend(page); await expect(page.locator('.cat')).not.toHaveCount(0);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    expect(await page.locator('#panel').evaluate((n) => n.scrollHeight - n.clientHeight), `${width}x${height}`).toBeLessThanOrEqual(0);
    // worst case for the width: every label at its full size
    expect(await page.locator('.cat-name').evaluateAll((l) => { l.forEach((n) => n.closest('.cat')!.classList.remove('away')); return l.filter((n) => n.scrollWidth > n.clientWidth + 1 || n.getBoundingClientRect().height > 22).map((n) => n.textContent); })).toEqual([]);
  }
});
test('four trains run between the cities, and stand still with reduced motion', async ({ page }) => {
  await enter(page); await expect(page.locator('#map .train')).toHaveCount(4);
  const at = () => page.locator('#map .train').first().evaluate((n) => (n as HTMLElement).style.transform);
  const a = await at(); await page.waitForTimeout(700); expect(await at()).not.toBe(a);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(300); const b = await at(); await page.waitForTimeout(500); expect(await at()).toBe(b);
});
test('3D comes by itself when you zoom in, and can be switched off @phone', async ({ page }) => {
  await enter(page); const b = page.getByRole('button', { name: '3D' }); await expect(b).toHaveAttribute('aria-pressed', 'true');
  const lean = () => page.evaluate(() => (window as any).losAntwerpos());
  expect((await lean()).pitch).toBe(0);
  await legend(page); await page.getByLabel('Search the map').fill('plantin-moretus'); await page.locator('#results button').first().click();
  await expect.poll(async () => (await lean()).pitch, { timeout: 8000 }).toBeGreaterThan(50); expect((await lean()).walls).toBe(true);
  await b.click(); await expect.poll(async () => (await lean()).pitch).toBe(0); await expect.poll(async () => (await lean()).walls).toBe(false);
  await page.reload(); await expect(b).toHaveAttribute('aria-pressed', 'false');
});
test('only the four cities are on the map', async ({ page }) => {
  await enter(page); await expect(page.locator('#cities button span')).toHaveText(['Antwerp', 'Mechelen', 'Brussels', 'Ghent']);
  await page.getByLabel('Search the map').fill('York Minster'); await expect(page.locator('#count')).toHaveText('0 places');
});
test('fast travel cuts to another city', async ({ page }) => { await enter(page); await page.getByRole('button', { name: /^Brussels/ }).click(); await expect(page.locator('#travel')).toBeVisible(); await expect(page.locator('#travel')).toBeHidden(); });
test('with reduced motion nothing keeps moving', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.getByRole('button', { name: 'Enter the city' }).click(); await expect(page.locator('#boot')).toBeHidden();
});
test('a failed load says so and can be retried', async ({ page }) => {
  await page.route('**/api/places', (r) => r.fulfill({ status: 500, body: '{}' }), { times: 1 });
  await enter(page); await page.getByRole('button', { name: 'Try again' }).click(); await expect(page.locator('#cities small').first()).toHaveText(/\d{3}/);
});
test('no accessibility findings @phone', async ({ page }) => {
  await page.goto('/'); await page.waitForTimeout(2000); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  await page.getByRole('button', { name: 'Enter the city' }).click(); await expect(page.locator('#boot')).toBeHidden(); await legend(page);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  await page.getByLabel('Search the map').fill('museum'); await page.locator('#results button').first().click(); await page.waitForTimeout(900);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
});
test('no sideways scroll @phone', async ({ page }) => { await enter(page); await legend(page); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); });
test('Dutch by default, and another language stays chosen', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage(); await page.goto('/'); await expect(page.locator('html')).toHaveAttribute('lang', /^nl/); await page.locator('#enter').click(); await expect(page.locator('#boot')).toBeHidden();
  await page.locator('#panel [data-lang=fr]').click(); await expect(page.locator('html')).toHaveAttribute('lang', /^fr/); await page.reload(); await expect(page.locator('html')).toHaveAttribute('lang', /^fr/); await page.context().close();
});
test('dark has no accessibility findings @phone', async ({ page }) => {
  await enter(page); await legend(page); await page.locator('#panel .theme').click(); await page.getByLabel('Search the map').fill('museum'); await page.locator('#results button').first().click(); await page.waitForTimeout(900);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
});
test('the pigeon sits on the tip of the cathedral, among gold houses and models', async ({ page }) => {
  await enter(page); await page.getByLabel('Search the map').fill('cathedral of our lady'); await page.locator('#results button').first().click();
  const now = () => page.evaluate(() => (window as any).losAntwerpos()); await expect.poll(async () => (await now()).bird, { timeout: 9000 }).toBeGreaterThan(110); await expect.poll(async () => (await now()).things, { timeout: 9000 }).toBeGreaterThan(100); expect((await now()).gold).toBeGreaterThan(5000);
});
test('one button shows metro, tram and bus @phone', async ({ page }) => {
  await enter(page); const b = page.locator('#transit'); await b.click(); await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(b).toHaveAttribute('aria-label', /hide/i); await b.click(); await expect(b).toHaveAttribute('aria-pressed', 'false');
});
test('the sources page has no accessibility findings', async ({ page }) => { await page.goto('/bronnen'); await expect(page.locator('h1')).toBeVisible(); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]); });
test('a place with exactly that name comes first', async ({ page }) => { await enter(page); await page.getByLabel('Search the map').fill('atomium'); await expect(page.locator('#results b').first()).toHaveText('Atomium'); });
