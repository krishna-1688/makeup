import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests', timeout: 60000, retries: 0,
  use: { baseURL: 'http://localhost:4321', trace: 'off' },
  webServer: { command: 'npx astro preview --port 4321', url: 'http://localhost:4321', reuseExistingServer: true },
});
