import { expect, test, type Locator } from '@playwright/test'
import { LONG_NAME, openAtExtremes, sendBeer, tasteBeer } from './extremes'

const shareOf = (text: Locator) =>
  text.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const { width } = range.getBoundingClientRect()
    return width / (element.closest('[class*="cap"], li')?.clientWidth ?? 0)
  })

const linesOf = (text: Locator) =>
  text.evaluate(
    (element) => element.clientHeight / Number.parseFloat(getComputedStyle(element).lineHeight),
  )

test.use({
  viewport: { width: 320, height: 568 },
  contextOptions: { reducedMotion: 'reduce' },
  serviceWorkers: 'block',
})

test('the rank of a new beer stays inside its cap with five figures', async ({ page }) => {
  await tasteBeer(page, '/app/scan')
  await expect.poll(() => shareOf(page.getByText('12345e', { exact: true }))).toBeLessThan(0.9)
})

test('the beers in common with a member stay inside their cap with five figures', async ({
  page,
}) => {
  await openAtExtremes(page, '/app/members/Lucas')
  const inCommon = page.getByRole('link', { name: /en commun/ }).first()
  await expect.poll(() => shareOf(inCommon.getByText('12345', { exact: true }))).toBeLessThan(0.9)
})

test('the ranks of a leaderboard stay apart from the badges with five figures', async ({
  page,
}) => {
  await openAtExtremes(page, '/app/friends')
  const world = page.getByRole('list', { name: 'Le monde' })
  const mine = world.getByRole('link', { name: /^Toi/ })
  await expect(mine).toBeVisible()
  const [rank, badge] = await mine.evaluate((row) => {
    const range = document.createRange()
    range.selectNodeContents(row.querySelector('[class*="rank"]') ?? row)
    return [
      range.getBoundingClientRect().right,
      row.querySelector('svg')?.getBoundingClientRect().left,
    ]
  })
  expect(rank).toBeLessThan(badge ?? 0)
})

test('the title of a sheet stops after three lines', async ({ page }) => {
  await sendBeer(page, '/app/collection/beer-0')
  const title = page.getByRole('dialog').getByRole('heading', { name: LONG_NAME })
  expect(await linesOf(title)).toBeLessThan(4)
})

test('a setting keeps the words of its label whole next to a long value', async ({ page }) => {
  await openAtExtremes(page, '/app/settings')
  for (const label of ['Thème', 'Nouveautés']) {
    expect(await linesOf(page.getByText(label, { exact: true }))).toBeLessThan(2)
  }
})

for (const width of [320, 360, 393]) {
  test.describe(`on a phone of ${width} px`, () => {
    test.use({ viewport: { width, height: 700 } })

    test('the figures of my profile keep inside their own tile', async ({ page }) => {
      await openAtExtremes(page, '/app/profile')
      const values = page
        .getByRole('listitem')
        .filter({ hasText: /(bières|formats|moyenne|hors.*série)$/ })
        .locator('strong')
      await expect(values).toHaveCount(4)
      const room = await values.evaluateAll((elements) =>
        elements.map(
          (value) => (value.parentElement?.clientWidth ?? 0) - value.getBoundingClientRect().width,
        ),
      )
      expect(Math.min(...room)).toBeGreaterThanOrEqual(0)
    })

    test('my level stays inside the screen', async ({ page }) => {
      await openAtExtremes(page, '/app/profile')
      const level = await page.getByRole('button', { name: /^Niveau/ }).boundingBox()
      expect((level?.x ?? width) + (level?.width ?? width)).toBeLessThanOrEqual(width)
    })
  })
}
