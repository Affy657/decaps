import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors } from './console'

type ManifestIcon = { src: string; sizes: string; purpose?: string }

const REQUIRED_ICON_SIZES = ['192x192', '512x512']

async function openManifestIcons(page: Page): Promise<ManifestIcon[]> {
  await page.goto('/')
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href')
  if (manifestUrl === null) throw new Error('The page has no manifest.')
  const manifest = await (await page.request.get(manifestUrl)).json()
  return manifest.icons
}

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

test('the manifest offers icons that exist, at the size they announce', async ({ page }) => {
  const icons = await openManifestIcons(page)
  expect(icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(REQUIRED_ICON_SIZES))
  const sizes = await page.evaluate(
    (sources) =>
      Promise.all(
        sources.map(async (source) => {
          const image = new Image()
          image.src = source
          await image.decode()
          return `${image.naturalWidth}x${image.naturalHeight}`
        }),
      ),
    icons.map((icon) => icon.src),
  )
  expect(sizes).toEqual(icons.map((icon) => icon.sizes))
})

test('only the icons that a phone crops fill their square', async ({ page }) => {
  const icons = await openManifestIcons(page)
  const cornerOpacity = (source: string) =>
    page.evaluate(async (address) => {
      const image = new Image()
      image.src = address
      await image.decode()
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('The browser draws no canvas.')
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, 1, 1).data[3]
    }, source)
  expect(icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
  const opacities = await Promise.all(icons.map((icon) => cornerOpacity(icon.src)))
  expect(opacities).toEqual(icons.map((icon) => (icon.purpose === 'maskable' ? 255 : 0)))
  expect(await cornerOpacity('/apple-touch-icon.png')).toBe(255)
})

test('the first load only fetches the texts of the phone', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (request) => scripts.push(new URL(request.url()).pathname))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
  expect(scripts.filter((path) => /\/fr-[^/]+\.js$/.test(path))).toHaveLength(1)
  expect(scripts.filter((path) => /\/en-[^/]+\.js$/.test(path))).toEqual([])
})
