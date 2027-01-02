// The share picture with the trams at the Pagoda Gate, on the real clock: node scripts/shoot-trams.mjs <address of a running copy> <folder>. Takes one every six seconds; pick the best.
import { chromium } from "@playwright/test"; const [, , base, out] = process.argv, b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu"] }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.addInitScript(() => { localStorage.setItem("la-theme", "light"); localStorage.setItem("la-lang", "en"); });
await p.route("**/js/app.js*", async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()) + "\nwindow.__map = map;" }); });
await p.goto(base + "#place-20003"); await p.waitForTimeout(7000); await p.evaluate(() => { document.querySelector("#t-close")?.click(); __map.jumpTo({ center: [4.4209, 51.2184], zoom: 18.3, pitch: 57, bearing: -20 }); });
for (let i = 0; i < 7; i++) { await p.waitForTimeout(6000); await p.screenshot({ path: `${out}/tram${i}.png` }); } await b.close();
