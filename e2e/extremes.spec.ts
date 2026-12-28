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

for (const address of ['/app/members/Lucas', '/app/members/Lucas/comparison']) {
  test(`the beers in common of ${address} stay inside their cap with five figures`, async ({
    page,
  }) => {
    await openAtExtremes(page, address)
    const inCommon = page.getByRole('link', { name: /en commun/ }).first()
    await expect.poll(() => shareOf(inCommon.getByText('12345', { exact: true }))).toBeLessThan(0.9)
  })
}

test('the counts of all the piles stay apart with five figures', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('leaderboard-view', 'piles'))
  await openAtExtremes(page, '/app/friends')
  await expect.poll(() => shareOf(page.getByText('12345', { exact: true }).first())).toBeLessThan(1)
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
