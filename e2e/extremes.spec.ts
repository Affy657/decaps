import { expect, test, type Locator } from '@playwright/test'
import { LONG_NAME, openAtExtremes, sendBeer, scanNewBeer } from './extremes'
import { openEntry } from './scan'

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

const edgesOf = (element: Locator) =>
  element.evaluate((shown) => {
    const { left, right, top, bottom } = shown.getBoundingClientRect()
    return { left, right, top, bottom }
  })

test.use({
  viewport: { width: 320, height: 568 },
  contextOptions: { reducedMotion: 'reduce' },
  serviceWorkers: 'block',
})

test('the rank of a new beer stays inside its cap with five figures', async ({ page }) => {
  await scanNewBeer(page, '/app/scan')
  await expect.poll(() => shareOf(page.getByText('12345e', { exact: true }))).toBeLessThan(0.9)
})

test('the ranks of a leaderboard stay apart from the badges with five figures', async ({
  page,
}) => {
  await openAtExtremes(page, '/app/friends/world')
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
        .filter({ hasText: /(bières|formats|albums|hors.*série)$/ })
        .locator('strong')
      await expect(values).toHaveCount(4)
      const room = await values.evaluateAll((elements) =>
        elements.map(
          (value) => (value.parentElement?.clientWidth ?? 0) - value.getBoundingClientRect().width,
        ),
      )
      expect(Math.min(...room)).toBeGreaterThanOrEqual(0)
    })

    test('a count and its word share one line that fits', async ({ page }) => {
      await openAtExtremes(page, '/app/profile')
      for (const line of [
        page.getByRole('link', { name: /abonnements$/ }).locator('> span'),
        page.getByRole('link', { name: /abonnés$/ }).locator('> span'),
        page.getByRole('button', { name: /^Niveau/ }).locator('strong + span'),
      ]) {
        await expect
          .poll(() => line.evaluate((element) => element.scrollWidth - element.clientWidth))
          .toBeLessThanOrEqual(0)
        const words = await line.evaluate((element) => ({
          height: element.getBoundingClientRect().height,
          size: Number.parseFloat(getComputedStyle(element.firstElementChild ?? element).fontSize),
        }))
        expect(words.height).toBeLessThan(2 * words.size)
      }
    })

    test('my rank and the chosen statistic share one line', async ({ page }) => {
      for (const statistic of ['formats', 'breweries', 'discoveries']) {
        await openAtExtremes(page, `/app/friends/world?by=${statistic}`)
        const button = page.getByRole('button', { name: /^Classer par/ })
        const rank = page.getByText('au monde')
        await expect(rank).toBeVisible()
        const [words, pill] = await Promise.all([edgesOf(rank), edgesOf(button)])
        expect(words.right).toBeLessThan(pill.left)
        expect(words.top).toBeLessThan(pill.bottom)
        expect(pill.right).toBeLessThan(width)
      }
    })

    test('my level stays inside the screen', async ({ page }) => {
      await openAtExtremes(page, '/app/profile')
      const level = await page.getByRole('button', { name: /^Niveau/ }).boundingBox()
      expect((level?.x ?? width) + (level?.width ?? width)).toBeLessThanOrEqual(width)
    })

    for (const textSize of ['100%', '200%']) {
      test(`no field of a new beer goes past its name with a text at ${textSize}`, async ({
        page,
      }) => {
        await openEntry(page)
        await page.addStyleTag({ content: `html { font-size: ${textSize} }` })
        const fields = page.getByRole('textbox')
        await expect(fields).toHaveCount(4)
        const farthest = () =>
          fields.evaluateAll((inputs) => {
            const [name = 0, ...others] = inputs.map((input) => input.getBoundingClientRect().right)
            return Math.max(...others) - name
          })
        await expect.poll(farthest).toBeCloseTo(0, 0)
      })
    }
  })
}
