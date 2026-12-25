import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4288', channel: 'chrome' },
  webServer: {
    command: 'npm run start -- --host 127.0.0.1 --port 4288 --strictPort',
    url: 'http://127.0.0.1:4288',
    reuseExistingServer: true,
  },
  timeout: 20000,
  expect: { timeout: 4000 },
  reporter: 'list',
})
