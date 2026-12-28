import { expect, test, type Page } from '@playwright/test'
import { openAsMember, openAsVisitor } from './account'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const FOAM = { light: '#fff7e3', dark: '#ebcf9c' }
const BEER = { light: '#ffcb24', dark: '#45200f' }
const AMBER = { light: '#ffb02e', dark: '#45200f' }

const LARGEST_GAP = 4

const barColor = (page: Page) =>
  page.evaluate(() => {
    const shown = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].find(
      ({ media }) => matchMedia(media).matches,
    )
    return shown?.content
  })

async function gapWithTop(page: Page, color: string): Promise<number> {
  const picture = await page.screenshot({ clip: { x: 0, y: 0, width: 9, height: 9 } })
  return page.evaluate(
    async ({ bytes, expected }) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const drawing = new OffscreenCanvas(image.width, image.height).getContext('2d')
      if (drawing === null) throw new Error('The browser cannot read a picture.')
      const pixelAt = (x: number, y: number) => [...drawing.getImageData(x, y, 1, 1).data]
      drawing.drawImage(image, 0, 0)
      const top = pixelAt(Math.floor(image.width / 2), 2)
      drawing.fillStyle = expected
      drawing.fillRect(0, 0, 1, 1)
      const bar = pixelAt(0, 0)
      return Math.max(...top.map((value, part) => Math.abs(value - (bar[part] ?? 0))))
    },
    { bytes: [...picture], expected: color },
  )
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`in the ${theme} theme`, () => {
    test.use({ colorScheme: theme })

    for (const { address, open, color } of [
      { address: '/app/profile', open: openAsMember, color: FOAM },
      { address: '/app/collection', open: openAsMember, color: FOAM },
      { address: '/app/settings', open: openAsMember, color: FOAM },
      { address: '/legal', open: openAsVisitor, color: FOAM },
      { address: '/app/collection/sornette', open: openAsMember, color: AMBER },
      { address: '/app/members/Lucas', open: openAsMember, color: BEER },
    ]) {
      test(`the bar of the phone continues the top of ${address}`, async ({ page }) => {
        await open(page, address)
        await expect(page.getByRole('heading').first()).toBeVisible()
        await expect.poll(() => barColor(page)).toBe(color[theme])
        await expect.poll(() => gapWithTop(page, color[theme])).toBeLessThan(LARGEST_GAP)
      })
    }
  })
}

test('the bar of the phone follows the page that scrolls', async ({ page }) => {
  await openAsMember(page, '/app/profile')
  await expect(page.getByRole('heading', { name: 'Favoris' })).toBeVisible()
  await expect.poll(() => barColor(page)).toBe(FOAM.light)
  await page.evaluate(() => window.scrollTo(0, 400))
  await expect.poll(() => barColor(page)).toBe(BEER.light)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => barColor(page)).toBe(FOAM.light)
})

test('the bar of the phone keeps its color between two screens of foam', async ({ page }) => {
  await openAsMember(page, '/app/profile')
  await expect.poll(() => barColor(page)).toBe(FOAM.light)
  await page.evaluate(() => {
    const seen = new Set<string>()
    const bar = document.querySelector('meta[data-bar="light"]')
    if (bar === null) return
    new MutationObserver(() => {
      seen.add(bar.getAttribute('content') ?? '')
      document.documentElement.dataset['barColors'] = [...seen].join(' ')
    }).observe(bar, { attributeFilter: ['content'] })
  })
  await page.getByRole('link', { name: 'Collection' }).click()
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await page.evaluate(async () => {
    for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame)
  })
  await expect(page.locator('html')).not.toHaveAttribute('data-bar-colors', /#ffcb24/)
})
