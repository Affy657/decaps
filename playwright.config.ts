import { defineConfig, devices } from '@playwright/test'

const BASE_URL = 'https://localhost:5183'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI === undefined ? 0 : 1,
  reporter: 'line',
  use: {
    baseURL: BASE_URL,
    ignoreHTTPSErrors: true,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    command: 'pnpm run dev:web',
    url: BASE_URL,
    ignoreHTTPSErrors: true,
    reuseExistingServer: process.env.CI === undefined,
  },
})
