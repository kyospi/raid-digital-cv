import { defineConfig, devices } from '@playwright/test';

// Tes berjalan terhadap build produksi (next build + next start).
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  webServer: {
    command: 'npm run build && npm run start -- -p 4173',
    port: 4173,
    reuseExistingServer: false,
    timeout: 240000,
  },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
  ],
});
