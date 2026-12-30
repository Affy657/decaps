import { defineConfig, devices } from '@playwright/test'

const DEV_URL = 'http://localhost:5183'
const BUILD_URL = 'http://localhost:5184'
const DEV_TESTS = [
  'activity.spec.ts',
  'adminLayout.spec.ts',
  'bottomBar.spec.ts',
  'collectionToolbar.spec.ts',
  'contrast.spec.ts',
  'extremes.spec.ts',
  'foundation.spec.ts',
  'loading.spec.ts',
  'longLists.spec.ts',
  'longTexts.spec.ts',
  'phoneBars.spec.ts',
  'qrCode.spec.ts',
  'reader.spec.ts',
  'removal.spec.ts',
  'scanContrast.spec.ts',
  'secondCheck.spec.ts',
  'shortScreens.spec.ts',
]
const ONE_BROWSER_DEV_TESTS = ['accessibility.spec.ts', 'underlinedActions.spec.ts']
const BUILD_TESTS = ['build.spec.ts', 'scan.spec.ts']
const CHROMIUM_BUILD_TESTS = ['notifications.spec.ts']
const PHONE_SIZE_TESTS = ['phoneSizes.spec.ts', 'simulations.spec.ts']
const reuseExistingServer = process.env.CI === undefined
const { BROWSER_PART: part, BROWSER_PARTS: parts } = process.env

const phoneSize = (name: string, device: string, testMatch = PHONE_SIZE_TESTS) => ({
  name,
  testMatch,
  use: {
    ...devices[device],
    baseURL: DEV_URL,
    screenshot: 'on',
  } as const,
})

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI === undefined ? 0 : 1,
  reporter: [
    ['line'],
    ...(part && parts
      ? [['./e2e/parts.ts', { part: Number(part), parts: Number(parts) }] as const]
      : []),
  ],
  use: {
    locale: 'fr-FR',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'android',
      testMatch: [...DEV_TESTS, ...ONE_BROWSER_DEV_TESTS],
      use: { ...devices['Pixel 7'], baseURL: DEV_URL },
    },
    {
      name: 'iphone',
      testMatch: DEV_TESTS,
      use: { ...devices['iPhone 15'], baseURL: DEV_URL },
    },
    {
      name: 'android-build',
      testMatch: [...BUILD_TESTS, ...CHROMIUM_BUILD_TESTS],
      use: { ...devices['Pixel 7'], baseURL: BUILD_URL },
    },
    {
      name: 'iphone-build',
      testMatch: BUILD_TESTS,
      use: { ...devices['iPhone 15'], baseURL: BUILD_URL },
    },
    phoneSize('small-iphone', 'iPhone SE'),
    ...(process.env.CI === undefined
      ? [phoneSize('narrow-android', 'Galaxy S24'), phoneSize('large-iphone', 'iPhone 17 Pro Max')]
      : [phoneSize('narrow-android', 'Galaxy S24', ['phoneSizes.spec.ts'])]),
  ],
  webServer: [
    { command: 'pnpm run dev:web', url: DEV_URL, reuseExistingServer },
    { command: 'pnpm run preview:web', url: BUILD_URL, reuseExistingServer },
  ],
})
