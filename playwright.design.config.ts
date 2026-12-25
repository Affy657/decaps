import { defineConfig, devices } from '@playwright/test'
import { DOCKER_BROWSER, DOCKER_BROWSER_SERVER } from './e2e/dockerBrowser'

const DEV_URL = 'http://localhost:5183'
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
    connectOptions: DOCKER_BROWSER,
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'], locale: 'fr-FR' } },
    { name: 'iphone', use: { ...devices['iPhone 15'], locale: 'en-GB' } },
  ],
  webServer: [
    { command: 'pnpm run dev:web', url: DEV_URL, reuseExistingServer },
    DOCKER_BROWSER_SERVER,
  ],
})
