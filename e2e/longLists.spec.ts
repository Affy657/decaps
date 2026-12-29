import { expect, test, type Page } from '@playwright/test'
import { openAtExtremes } from './extremes'

const BEERS = 400
const MOST_DRAWN = 60
const FAR_DOWN = 9000
const DRAWING = 'clipPath'

const beers = (page: Page) => page.getByRole('main').getByRole('listitem')
const drawnBeers = (page: Page) => beers(page).filter({ has: page.locator(DRAWING) })

function beersInView(page: Page) {
  return beers(page).evaluateAll(
    (items, drawing) =>
      items.flatMap((item, place) => {
        const { top, bottom } = item.getBoundingClientRect()
        return bottom > 0 && top < innerHeight
          ? [{ place, isDrawn: item.querySelector(drawing) !== null }]
          : []
      }),
    DRAWING,
  )
}

async function scrollTo(page: Page, top: number): Promise<void> {
  await page.evaluate((place) => window.scrollTo({ top: place, behavior: 'instant' }), top)
  await expect
    .poll(async () => (await beersInView(page)).every(({ isDrawn }) => isDrawn))
    .toBe(true)
}

for (const layout of ['cards', 'list']) {
  test(`a collection of ${BEERS} beers, in ${layout}, draws only those near the screen`, async ({
    page,
  }) => {
    await openAtExtremes(page, `/app/collection?layout=${layout}`)
    await expect(beers(page)).toHaveCount(BEERS)
    await scrollTo(page, 0)
    expect(await drawnBeers(page).count()).toBeLessThan(MOST_DRAWN)
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    await scrollTo(page, height)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height)
  })
}

test('nothing in the collection has a filter, which an iPhone computes at each scroll', async ({
  page,
}) => {
  await openAtExtremes(page, '/app/collection')
  await expect(drawnBeers(page).first()).toBeVisible()
  const filtered = await beers(page)
    .locator('*')
    .evaluateAll((parts) => parts.filter((part) => getComputedStyle(part).filter !== 'none').length)
  expect(filtered).toBe(0)
})

test('coming back to a beer far down finds it drawn from the first picture', async ({ page }) => {
  await openAtExtremes(page, '/app/collection')
  await expect(beers(page)).toHaveCount(BEERS)
  await scrollTo(page, FAR_DOWN)
  const inView = await beersInView(page)
  const { place } = inView[Math.floor(inView.length / 2)] ?? { place: 0 }
  await beers(page).nth(place).getByRole('link').click()
  await expect(page.getByRole('button', { name: 'Plus d’actions' })).toBeVisible()
  await page.evaluate((opened) => {
    const watcher = new MutationObserver(() => {
      const item = document.querySelector(`main li:nth-child(${opened + 1})`)
      if (item === null) return
      watcher.disconnect()
      document.documentElement.dataset.found =
        item.querySelector('clipPath') === null ? 'empty' : 'drawn'
    })
    watcher.observe(document.body, { childList: true, subtree: true })
  }, place)
  await page.goBack()
  await expect(page.locator('html[data-found="drawn"]')).toBeAttached()
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(FAR_DOWN / 2)
})
