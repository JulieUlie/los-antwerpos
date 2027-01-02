import { defineConfig, devices } from '@playwright/test';
// TEST_PORT lets parts of the suite run side by side, each with its own server and store
export const PORT = Number(process.env.TEST_PORT ?? 8160);
const BASE = `http://127.0.0.1:${PORT}`, STATE = `.wrangler/test-state-${PORT}`;
export const PASSWORD = 'local-test-password';
export default defineConfig({
  testDir: './tests', outputDir: `test-results/${PORT}`, workers: process.env.CI ? 1 : 4, fullyParallel: true, timeout: process.env.CI ? 120_000 : 60_000, expect: { timeout: process.env.CI ? 30_000 : 10_000 }, retries: process.env.CI ? 1 : 0, reporter: [['list'], ['html', { open: 'never', outputFolder: `playwright-report/${PORT}` }]],
  globalSetup: './tests/overpass.ts',
  // the map draws on the graphics card here; a machine without one (CI) draws in software and gets fewer browsers at a time
  use: { baseURL: BASE, trace: 'retain-on-failure', launchOptions: process.env.CI ? {} : { args: ['--use-angle=d3d11', '--enable-gpu'] } },
  projects: [
    { name: 'rules', testMatch: /rules\.spec/ },
    { name: 'hours', testMatch: /hours\.spec/, use: { ...devices['Desktop Chrome'] } },
    { name: 'map', testMatch: /map\.spec/, use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', testMatch: /map\.spec/, grep: /@phone/, use: { ...devices['Pixel 7'] } },
    { name: 'admin', testMatch: /admin\.spec/, use: { ...devices['Desktop Chrome'] }, dependencies: ['map', 'phone'] },
  ],
  webServer: { command: `node -e "require('fs').rmSync('${STATE}',{recursive:true,force:true})" && npx wrangler dev --port ${PORT} --ip 127.0.0.1 --var ADMIN_PASSWORD:${PASSWORD} --var RIDES_URL:http://127.0.0.1:9/ --var OVERPASS_URL:http://127.0.0.1:${PORT + 1}/ --persist-to ${STATE}`, url: `${BASE}/api/health`, reuseExistingServer: false, timeout: 120_000 },
});
