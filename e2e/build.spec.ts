import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './console'

const REQUIRED_ICON_SIZES = ['192x192', '512x512']

test('the build serves the scan page without any console error', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
  expect(errors).toEqual([])
})

test('the build leaves out the component gallery', async ({ page }) => {
  await page.goto('/design')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
})

test('the build registers its service worker', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await page.goto('/')
  const scope = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    return registration.scope
  })
  expect(scope).toBe(new URL('/', page.url()).href)
})

test('the manifest offers icons that exist', async ({ page, request }) => {
  await page.goto('/')
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href')
  if (manifestUrl === null) throw new Error('The page has no manifest.')
  const manifest = await (await request.get(manifestUrl)).json()
  const icons: { src: string; sizes: string }[] = manifest.icons
  expect(icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(REQUIRED_ICON_SIZES))
  const responses = await Promise.all(icons.map((icon) => request.get(icon.src)))
  expect(responses.every((response) => response.ok())).toBe(true)
})

test('the first load only fetches the texts of the phone', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (request) => scripts.push(new URL(request.url()).pathname))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
  expect(scripts.filter((path) => /\/fr-[^/]+\.js$/.test(path))).toHaveLength(1)
  expect(scripts.filter((path) => /\/en-[^/]+\.js$/.test(path))).toEqual([])
})
