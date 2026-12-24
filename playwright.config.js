import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4195',
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    viewport: { width: 1366, height: 768 },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4195 --strictPort',
    url: 'http://127.0.0.1:4195',
  },
})
