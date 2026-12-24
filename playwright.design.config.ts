import { defineConfig, devices } from '@playwright/test'

const DEV_URL = 'http://localhost:5183'
const BROWSER_URL = 'http://127.0.0.1:3100'
const reuseExistingServer = process.env.CI === undefined

export default defineConfig({
  testDir: 'e2e',
  testMatch: 'design.spec.ts',
  outputDir: 'test-results/design',
  snapshotPathTemplate: '{testDir}/design-screenshots/{projectName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: process.env.CI !== undefined,
  reporter: 'line',
  expect: { toHaveScreenshot: { threshold: 0, maxDiffPixels: 20 } },
  use: {
    baseURL: DEV_URL,
    connectOptions: {
      wsEndpoint: BROWSER_URL.replace('http', 'ws'),
      exposeNetwork: '<loopback>',
    },
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'], locale: 'fr-FR' } },
    { name: 'iphone', use: { ...devices['iPhone 15'], locale: 'en-GB' } },
  ],
  webServer: [
    { command: 'pnpm run dev:web', url: DEV_URL, reuseExistingServer },
    {
      command: 'docker compose -f compose.browser.yaml up',
      url: BROWSER_URL,
      timeout: 300_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
      reuseExistingServer,
    },
  ],
})
