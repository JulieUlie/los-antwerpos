import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { inCats } from './overpass';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('la-lang')) localStorage.setItem('la-lang', 'en'); });
  // no outside calls: an empty tile source is enough, the places come from the app itself
  await page.route('https://tiles.openfreemap.org/**', (r) => r.request().url().endsWith('/planet') ? r.fulfill({ json: { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/t/{z}/{x}/{y}.pbf'], maxzoom: 14 } }) : r.fulfill({ status: 204, body: '' }));
});
const enter = async (page: Page) => { await page.goto('/'); await page.getByRole('button', { name: 'Enter the city' }).click(); await expect(page.locator('#boot')).toBeHidden({ timeout: 30_000 }); }; // it opens when the city is really there; eight browsers at once take longer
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
  await enter(page); const name = async (c: string) => page.locator(`[data-cat=${c}]`).click();
  await name('museum'); await expect(page.locator('#count')).toContainText(`${inCats('museum')} places`);
  await name('bar'); await expect(page.locator('#count')).toContainText(`${inCats('museum', 'bar')} places`);
  await page.getByRole('button', { name: 'Show everything' }).click(); await expect(page.locator('#results')).toBeHidden();
});
test('a shared link opens the place without the title screen @phone', async ({ page }) => { await page.goto('/#place-1'); await expect(page.locator('#boot')).toBeHidden(); await expect(page.locator('#t-name')).toContainText('Wibra'); });
test('every faith has its own drawing and its own line in the legend', async ({ page }) => {
  await enter(page); await expect(page.locator('#legend [data-cat]').first()).toBeAttached();
  for (const c of ['cathedral', 'church', 'orthodox', 'mosque', 'synagogue', 'temple', 'pagoda']) await expect(page.locator(`[data-cat=${c}]`), c).toHaveCount(1);
  await expect(page.locator('[data-cat=worship]')).toHaveCount(0);
  for (const w of ['Mosque', 'Synagogue', 'Cathedral', 'Temple']) { await page.getByLabel('Search the map').fill(w); await expect(page.locator('#results small').filter({ hasText: w }).first()).toBeVisible(); }
});
test('the legend shows only what is on the map, and grows when you zoom in', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await enter(page); const lines = () => page.locator('#legend li:not([hidden])').count();
  await expect.poll(lines).toBeGreaterThan(5); await page.mouse.move(800, 450);
  for (let i = 0; i < 14; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(60); } await expect.poll(lines, { timeout: 15_000 }).toBeLessThan(8); const few = await lines();
  await page.getByRole('button', { name: /^Antwerp/ }).click(); await expect.poll(lines, { timeout: 15_000 }).toBeGreaterThan(few + 3);
});
test('the legend fits without scrolling, one line per item @phone', async ({ page }, info) => {
  const sizes = info.project.name === 'phone' ? [[412, 839], [375, 812]] : [[1920, 1080], [1440, 860], [1366, 650], [1280, 720]];
  await enter(page); await legend(page); await expect(page.locator('.cat')).not.toHaveCount(0);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    if (width > 1000) expect(await page.locator('#panel').evaluate((n) => n.getBoundingClientRect().right / innerWidth), 'a fifth of the screen').toBeLessThanOrEqual(0.2001);
    expect(await page.locator('#panel').evaluate((n) => n.scrollHeight - n.clientHeight), `${width}x${height}`).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400); await expect(page.locator('.cat:visible').first()).toBeVisible(); const cells = await page.locator('.cat').evaluateAll((l) => { const box = document.querySelector('#panel')!.getBoundingClientRect(); return l.filter((n) => n.getClientRects().length).map((n) => { const r = n.getBoundingClientRect(); return { inside: r.left >= box.left && r.right <= box.right + 1 && r.bottom <= box.bottom + 1, n: n.querySelector('.n')!.textContent, name: n.getAttribute('aria-label') || n.getAttribute('title') }; }); });
    expect(cells.length).toBeGreaterThan(0); for (const c of cells) { expect(c.inside, c.name!).toBe(true); expect(c.n).toMatch(/\d/); expect(c.name!.length).toBeGreaterThan(2); }
  }
});
test('four trains run between the cities, and stand still with reduced motion', async ({ page }) => {
  await enter(page); await expect(page.locator('#map .train')).toHaveCount(4);
  const at = () => page.locator('#map .train').evaluateAll((l) => l.map((n) => (n as HTMLElement).style.transform).join()) /* one may be waiting at its station */;
  const a = await at(); await page.waitForTimeout(700); expect(await at()).not.toBe(a);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(300); const b = await at(); await page.waitForTimeout(500); expect(await at()).toBe(b);
});
test('3D comes by itself when you zoom in, and can be switched off @phone', async ({ page }) => {
  await enter(page); const b = page.getByRole('button', { name: '3D' }); await expect(b).toHaveAttribute('aria-pressed', 'true');
  const lean = () => page.evaluate(() => (window as any).losAntwerpos());
  expect((await lean()).pitch).toBeGreaterThan(50); // it starts in the street, at Astridplein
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
  await page.route('**/places.json', (r) => r.fulfill({ status: 500, body: '{}' }), { times: 1 });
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
test('the pigeon grows and shrinks with the zoom', async ({ page }) => {
  await enter(page); await page.getByLabel('Search the map').fill('cathedral of our lady'); await page.locator('#results button').first().click(); await page.waitForTimeout(3500);
  const wide = () => page.locator('.pigeon .bird').evaluate((n) => n.getBoundingClientRect().width), near = await wide();
  for (let i = 0; i < 2; i++) { await page.getByRole('button', { name: 'Zoom out' }).click(); await page.waitForTimeout(500); } const far = await wide(); expect(far).toBeLessThan(near * 0.6);
  await page.getByRole('button', { name: 'Zoom in' }).click(); await page.waitForTimeout(500); expect(await wide()).toBeGreaterThan(far * 1.3);
});
test('nothing covers the middle of the screen @phone', async ({ page }, info) => {
  const sizes = info.project.name === 'phone' ? [[412, 839], [375, 667]] : [[1920, 1080], [1280, 720], [1000, 700], [844, 390], [768, 1024]];
  await page.goto('/#place-289'); await expect(page.locator('#ticket')).toBeVisible();
  const over = () => page.evaluate(() => [0.4, 0.5, 0.6].flatMap((x) => [0.43, 0.5, 0.57].map((y) => document.elementFromPoint(innerWidth * x, innerHeight * y)!)).filter((e) => e.closest('#panel, #ticket, #problem, #bar, .turn, #tilt, #transit')).length);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(300); expect(await over(), `ticket ${width}x${height}`).toBe(0);
    if (width < 1280) await page.evaluate(() => { document.querySelector<HTMLElement>('#ticket')!.hidden = true; document.querySelector<HTMLElement>('#menu')!.click(); });
    await page.locator('#search').fill('museum'); await page.waitForTimeout(200); expect(await over(), `search ${width}x${height}`).toBe(0);
    await page.locator('#search').fill(''); expect(await over(), `legend ${width}x${height}`).toBe(0);
    if (width < 1280) await page.evaluate(() => { document.querySelector<HTMLElement>('#menu')!.click(); document.querySelector<HTMLElement>('#ticket')!.hidden = false; });
  }
});
test('the map turns 45 degrees either way, with buttons and keys', async ({ page }) => {
  await page.goto('/#place-335'); await page.waitForFunction(() => (window as any).losAntwerpos?.().zoom >= 15.9); const at = () => page.evaluate(() => Math.round((window as any).losAntwerpos().bearing)); const first = await at();
  await page.locator('#turn-right').click(); await expect.poll(at).toBe(first + 45); await page.locator('#turn-left').click(); await expect.poll(at).toBe(first); await page.locator('#map canvas').first().focus(); await page.keyboard.press('q'); await expect.poll(at).toBe(first - 45);
});
test('cars, cyclists and walkers move along the streets, and not with reduced motion', async ({ page, browser }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); await page.goto('/#place-335'); const now = () => page.evaluate(() => (window as any).losAntwerpos()); await expect.poll(async () => Object.keys((await now()).traffic).sort().join(), { timeout: 30_000 }).toBe('bike,bus,car,taxi,tram,walk');
  const a = JSON.stringify((await now()).some); await expect.poll(async () => JSON.stringify((await now()).some)).not.toBe(a);
  const still = await browser.newPage({ reducedMotion: 'reduce' }); await still.goto('/#place-335'); await still.waitForTimeout(5000); expect(await still.evaluate(() => (window as any).losAntwerpos().traffic)).toEqual({}); await still.close();
});
test('nobody disappears while you watch: the same people live on', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); await page.goto('/#place-20003'); const l = () => page.evaluate(() => (window as any).losAntwerpos().lives); await expect.poll(async () => (await l()).seen.length, { timeout: 30_000 }).toBeGreaterThan(15);
  const first = await l(); await page.waitForTimeout(6000); const then = await l(), here = new Set(then.seen), lost = first.seen.filter((i: number) => !here.has(i)).length - (then.boarded - first.boarded); expect(lost, 'only somebody at the edge may walk out of the picture').toBeLessThanOrEqual(3); expect(then.seen.length).toBeGreaterThan(10);
});
test('no track through the middle of the loop at Astridplein: tunnels are not drawn in the street', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); await page.route('**/js/app.js*', async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()) + '\nwindow.__map = map;' }); }); await page.goto('/#place-20003');
  const rails = () => page.evaluate(() => { const m = (window as any).__map; if (!m?.isStyleLoaded()) return null; return m.queryRenderedFeatures({ layers: ['rail', 'rail-ink', 'rail-tie'] }).map((f: any) => f.properties.brunnel || 'street'); });
  let seen: string[] = []; await expect.poll(async () => (seen = (await rails()) || seen).length, { timeout: 30_000 }).toBeGreaterThan(3); expect(seen).not.toContain('tunnel'); await expect(page.locator('#area')).toContainText(/\w/); await expect(page.locator('.roots'), 'no flags with shares under the name').toHaveCount(0);
});
test('a tram arrives when the timetable says so, with its number, and people get on or off', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); const enc = (l: number[][]) => { let y = 0, x = 0, o = ''; const w = (v: number) => { let n = v < 0 ? ~(v << 1) : v << 1; while (n >= 32) { o += String.fromCharCode((32 | (n & 31)) + 63); n >>= 5; } o += String.fromCharCode(n + 63); }; for (const [a, b] of l) { const p = Math.round(b * 1e5), q = Math.round(a * 1e5); w(p - y); w(q - x); y = p; x = q; } return o; };
  const A = [4.4185, 51.2189], B = [4.4207, 51.2186], C = [4.4232, 51.2183], at = Math.round(Date.now() / 1000); let asked = 0;
  await page.route('**/api/ritten/**', (r) => { asked++; return r.fulfill({ json: { at, trips: [['test', 1, '11', 2, '#c8d300', 0, [...A, -10, 1, ...B, 26, 34, ...C, 90, 95], [enc([A, B]), enc([B, C])]]] } }); });
  await page.goto('/#place-20003'); const l = () => page.evaluate(() => (window as any).losAntwerpos().lives); await expect.poll(async () => (await l()).lines.join(), { timeout: 30_000 }).toBe('11'); await expect(page.locator('#lijnnummers b')).toHaveText('11 +2′');
  await expect.poll(async () => (await l()).calls, { timeout: 45_000, intervals: [250] }).toBeGreaterThan(0); const late = Date.now() / 1000 - at - 26; expect(Math.abs(late), 'seconds off').toBeLessThan(8); expect(asked, 'at most once a minute').toBe(1);
});
test('people and vehicles are drawn in colour, not as dark holes', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); await page.route('**/js/app.js*', async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()) + '\nwindow.__map = map;' }); });
  await page.goto('/#place-20003'); await expect.poll(async () => (await page.evaluate(() => (window as any).losAntwerpos().lives)).seen.length, { timeout: 30_000 }).toBeGreaterThan(10);
  const drawn = await page.evaluate(() => new Promise<{ changed: number; clear: number; bright: number }>((done) => {
    const m = (window as any).__map, l = m.getLayer('traffic').implementation, real = l.render, read = (g: WebGL2RenderingContext) => { const p = new Uint8Array(g.drawingBufferWidth * g.drawingBufferHeight * 4); g.readPixels(0, 0, g.drawingBufferWidth, g.drawingBufferHeight, g.RGBA, g.UNSIGNED_BYTE, p); return p; };
    l.render = (g: WebGL2RenderingContext, a: unknown) => { const p = read(g); real.call(l, g, a); const q = read(g); let changed = 0, clear = 0, bright = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2] || p[i + 3] !== q[i + 3]) { changed++; if (q[i + 3] < 250) clear++; if (Math.max(q[i], q[i + 1], q[i + 2]) > 110) bright++; } if (changed > 200) { l.render = real; done({ changed, clear, bright }); } }; m.triggerRepaint();
  }));
  expect(drawn.clear, 'holes in the picture').toBe(0); expect(drawn.bright / drawn.changed, 'the share with a clear colour').toBeGreaterThan(0.03); // as holes it is exactly 0; how much is bright depends on who walks by
});
test('a tram stays on its own line when you jump to another part of the city', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); await page.route('**/js/app.js*', async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()) + '\nwindow.__map = map;' }); });
  const enc = (l: number[][]) => { let y = 0, x = 0, o = ''; const w = (v: number) => { let n = v < 0 ? ~(v << 1) : v << 1; while (n >= 32) { o += String.fromCharCode((32 | (n & 31)) + 63); n >>= 5; } o += String.fromCharCode(n + 63); }; for (const [a, b] of l) { const p = Math.round(b * 1e5), q = Math.round(a * 1e5); w(p - y); w(q - x); y = p; x = q; } return o; };
  const A = [4.4185, 51.2189], B = [4.4232, 51.2183], at = Math.round(Date.now() / 1000); await page.route('**/api/ritten/**', (r) => r.fulfill({ json: { at, trips: r.request().url().endsWith('/73/1280') ? [['test', 1, '11', null, '#c8d300', 0, [...A, -10, 1, ...B, 200, 210], [enc([A, B])]]] : [['south', 1, '10', null, '#c8d300', 0, [4.38822, 51.19598, -10, 1, 4.38992, 51.19826, 200, 210], [enc([[4.38822, 51.19598], [4.38992, 51.19826]])]]] } }));
  await page.goto('/#place-20003'); const where = () => page.evaluate(() => (window as any).__map?.getLayer('traffic')?.implementation.where() ?? []) as Promise<[string, number, number][]>; await expect.poll(async () => (await where()).length, { timeout: 30_000 }).toBe(1);
  const off = ([, x, y]: [string, number, number]) => { const X = 69700, Y = 111200, dx = (B[0] - A[0]) * X, dy = (B[1] - A[1]) * Y, px = (x - A[0]) * X, py = (y - A[1]) * Y, f = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy))); return Math.hypot(px - f * dx, py - f * dy); };
  for (const r of await where()) expect(off(r)).toBeLessThan(15);
  const step = await page.evaluate(async () => { const m = (window as any).__map, w = m.getLayer('traffic').implementation.where; let prev = w()[0], top = 0; for (let i = 0; i < 80; i++) { if (i % 14 === 0) m.panBy([i % 56 < 28 ? 300 : -300, i % 28 ? 110 : -110], { duration: 500 }); await new Promise((r) => setTimeout(r, 50)); const now = w()[0]; if (now && prev) top = Math.max(top, Math.hypot((now[1] - prev[1]) * 69700, (now[2] - prev[2]) * 111200)); prev = now; } return top; });
  expect(step, 'metres in one step while the camera moves').toBeLessThan(12);
  for (const c of [[4.421, 51.2165], [4.3865, 51.199]]) { await page.evaluate((c) => (window as any).__map.jumpTo({ center: c, zoom: 16 }), c); for (let i = 0; i < 12; i++) { for (const r of (await where()).filter((r) => r[0] === '11')) expect(off(r), 'metres from its own line').toBeLessThan(25); await page.waitForTimeout(250); } }
  await expect.poll(async () => (await where()).map((r) => r[0]), { timeout: 20_000, message: 'the trams of the new place come' }).toContain('10');
});
test('the ticket hangs under the buttons, as wide as their row, and nothing scrolls', async ({ page }) => {
  for (const [width, height] of [[1440, 860], [1280, 720]]) {
    await page.setViewportSize({ width, height }); await page.goto('/#place-289'); await expect(page.locator('#ticket')).toBeVisible();
    const box = async (s: string) => (await page.locator(s).first().boundingBox())!, card = await box('#ticket'), zoom = await box('.maplibregl-ctrl-group'), last = await box('#turn-right');
    expect(card.y).toBeGreaterThanOrEqual(last.y + last.height); expect(Math.abs(card.x - zoom.x)).toBeLessThan(8); expect(Math.abs(card.x + card.width - last.x - last.width)).toBeLessThan(3);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollHeight <= innerHeight, document.querySelector('#map canvas')!.getBoundingClientRect().width === innerWidth, document.querySelector('#map canvas')!.getBoundingClientRect().height === innerHeight])).toEqual([true, true, true, true]);
  }
  await expect(page.locator('#mini-map')).toHaveCount(0);
});
test('an icon in the legend tells its name when you point at it or reach it with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await enter(page); const c = page.locator('.cat:visible').first(); await expect(c).toBeVisible(); const name = (await c.getAttribute('title'))!.split(' (')[0];
  await c.hover(); await expect(page.locator('#panel')).toContainText(name); await page.mouse.move(800, 450); await expect(page.locator('#panel')).not.toContainText(name); await c.focus(); await expect(page.locator('#panel')).toContainText(name);
});
test('W A S D walk over the map, but not while you type', async ({ page }) => {
  await page.goto('/#place-335'); await expect(page.locator('#veil')).toBeHidden(); await page.waitForFunction(() => (window as any).losAntwerpos?.().zoom >= 15.9); const at = () => page.evaluate(() => (window as any).losAntwerpos().center as number[]);
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur()); await page.waitForTimeout(1000);
  for (const [key, axis, sign] of [['w', 1, 1], ['s', 1, -1], ['d', 0, 1], ['a', 0, -1]] as const) { const a = await at(); await page.keyboard.down(key); await page.waitForTimeout(500); await page.keyboard.up(key); await page.waitForTimeout(600); const b = await at(); expect(Math.sign(b[axis] - a[axis]), key).toBe(sign); await page.waitForTimeout(200); expect(await at(), 'stands still again').toEqual(b); }
  const a = await at(); await page.locator('#search').focus(); await page.keyboard.type('wasd'); await page.waitForTimeout(500); expect(await at()).toEqual(a); await expect(page.locator('#search')).toHaveValue('wasd');
});
test('after the real sunset it is night on the map, in light and in dark mode', async ({ browser }) => {
  for (const theme of ['light', 'dark']) for (const [time, night] of [['2027-01-01T12:00:00Z', 0], ['2027-01-01T18:00:00Z', 1]] as const) {
    const page = await browser.newPage(); await page.clock.setFixedTime(new Date(time)); await page.addInitScript((x) => localStorage.setItem('la-theme', x), theme); await page.goto('/#place-335');
    await expect.poll(() => page.evaluate(() => (window as any).losAntwerpos?.().sky?.night), theme + time).toBe(night); await page.close();
  }
});
test('the people differ per neighbourhood', async ({ page }) => {
  await page.unroute('https://tiles.openfreemap.org/**'); const who = async (id: number) => { await page.goto('about:blank'); await page.goto('/#place-' + id); await expect.poll(() => page.evaluate(() => Object.values((window as any).losAntwerpos?.().who || {}).reduce((a: any, b: any) => a + b, 0)), { timeout: 30_000 }).toBeGreaterThan(8); return page.evaluate(() => (window as any).losAntwerpos().who); };
  const a = await who(11758); expect((a.coat || 0) + (a.longskirt || 0)).toBeGreaterThan(2); expect(Object.keys(a).length).toBeGreaterThan(3); const b = await who(11766); expect(b.coat || 0).toBe(0);
});
test('walking works straight after the title screen and after closing a ticket, also on azerty', async ({ page }) => {
  await enter(page); await page.waitForTimeout(1500); const at = () => page.evaluate(() => (window as any).losAntwerpos().center[0]); let a = await at(); await page.keyboard.down('d'); await page.waitForTimeout(400); await page.keyboard.up('d'); await page.waitForTimeout(500); expect(await at()).toBeGreaterThan(a); await expect(page.locator('#search')).toHaveValue('');
  a = await at(); await page.evaluate(() => { const k = (t: string) => window.dispatchEvent(new KeyboardEvent(t, { key: 'q', code: 'KeyA' })); k('keydown'); setTimeout(() => k('keyup'), 400); }); await page.waitForTimeout(1000); expect(await at()).toBeLessThan(a);
});
test('choosing a category leaves the middle of the screen free @phone', async ({ page }) => {
  await enter(page); await legend(page); await page.locator('.cat:visible').first().click(); await expect(page.locator('#results')).toBeVisible(); await page.waitForTimeout(400);
  expect(await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)!.closest('#panel'))).toBe(false);
});
test('the city loads behind the title: the bar fills, Enter pressed early still gets you in, and no live times are asked before that', async ({ page }) => {
  const asked: string[] = []; page.on('request', (r) => { if (/api\/(ritten|traffic)/.test(r.url())) asked.push(r.url()); });
  await page.goto('/'); await expect(page.locator('#busy')).toHaveText('The city is ready', { timeout: 20000 }); expect(asked).toEqual([]);
  await page.reload(); await page.getByRole('button', { name: 'Enter the city' }).click(); await expect(page.locator('#boot')).toBeHidden({ timeout: 30_000 }); expect(await page.evaluate(() => (window as any).losAntwerpos().gold)).toBeGreaterThan(1000); await expect(page.locator('#in-view')).toContainText(/[1-9]/);
});
test('the picked building gets a white outline that goes away with the ticket', async ({ page }) => {
  await page.goto('/#place-289'); const n = () => page.evaluate(() => (window as any).losAntwerpos?.().picked); await expect.poll(n, { timeout: 12000 }).toBeGreaterThan(50); await page.keyboard.press('Escape'); await expect.poll(n).toBe(0);
});
test('the map asks for your location, goes there on yes, and starts at Astridplein without it', async ({ browser }) => {
  const at = (page: any) => page.evaluate(() => (window as any).losAntwerpos().center), near = (a: number[], b: number[]) => Math.hypot((a[0] - b[0]) * 69.6, (a[1] - b[1]) * 111.2);
  for (const yes of [true, false]) {
    const c = await browser.newContext({ locale: 'en', permissions: yes ? ['geolocation'] : [], geolocation: { longitude: 4.3997, latitude: 51.2212 } }), page = await c.newPage(); await page.goto('/'); await expect(page.locator('#says text')).not.toBeEmpty();
    await page.locator('#enter').click(); await expect(page.locator('#boot')).toBeHidden({ timeout: 15000 }); await expect(page.locator('#ask')).toBeVisible(); expect(near(await at(page), [4.4212, 51.2185])).toBeLessThan(0.15);
    await page.locator(yes ? '#ask-yes' : '#ask-no').click(); await expect(page.locator('#ask')).toBeHidden(); await expect.poll(async () => near(await at(page), yes ? [4.3997, 51.2212] : [4.4212, 51.2185]), { timeout: 10000 }).toBeLessThan(0.15); await c.close();
  }
});
