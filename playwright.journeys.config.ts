import { defineConfig, devices } from '@playwright/test'
import { DOCKER_BROWSER, DOCKER_BROWSER_SERVER } from './e2e/dockerBrowser'
import { PREVIOUS_VERSION_SERVER } from './e2e/previousVersion'

const APP_URL = 'http://localhost:5184'
const READY_URL = 'http://localhost:5183/api/health/ready'
const GOING_BACK = 'goingBack.spec.ts'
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
    { name: 'sessions', testMatch: 'sessions.setup.ts' },
    {
      name: 'android',
      testIgnore: GOING_BACK,
      use: { ...devices['Pixel 7'] },
      dependencies: ['sessions'],
    },
    {
      name: 'iphone',
      testIgnore: GOING_BACK,
      use: { ...devices['iPhone 15'] },
      dependencies: ['sessions'],
    },
    { name: 'previous version', testMatch: GOING_BACK, dependencies: ['android', 'iphone'] },
  ],
  webServer: [
    {
      command: 'pnpm run dev',
      url: READY_URL,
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
    PREVIOUS_VERSION_SERVER,
    DOCKER_BROWSER_SERVER,
  ],
})
