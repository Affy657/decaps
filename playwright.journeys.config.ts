import { defineConfig, devices } from '@playwright/test'
import { DOCKER_BROWSER, DOCKER_BROWSER_SERVER } from './e2e/dockerBrowser'

const APP_URL = 'http://localhost:5184'
const CATALOG_URL = 'http://localhost:5183/api/codes/02000000000015'
const reuseExistingServer = process.env.CI === undefined

export default defineConfig({
  testDir: 'e2e/journeys',
  outputDir: 'test-results/journeys',
  fullyParallel: true,
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI === undefined ? 0 : 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: 'line',
  use: {
    baseURL: APP_URL,
    locale: 'fr-FR',
    serviceWorkers: 'block',
    trace: 'on-first-retry',
    connectOptions: DOCKER_BROWSER,
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'admin', testMatch: 'admin.setup.ts' },
    { name: 'android', use: { ...devices['Pixel 7'] }, dependencies: ['admin'] },
    { name: 'iphone', use: { ...devices['iPhone 15'] }, dependencies: ['admin'] },
  ],
  webServer: [
    {
      command: 'pnpm run dev',
      url: CATALOG_URL,
      timeout: 480_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 30_000 },
      reuseExistingServer,
    },
    {
      command: 'pnpm run preview:web',
      url: APP_URL,
      timeout: 180_000,
      reuseExistingServer,
    },
    DOCKER_BROWSER_SERVER,
  ],
})
