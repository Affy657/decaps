import { expect, test, type Locator, type Page } from '@playwright/test'
import { openWhileWaiting } from './account'

const FRAME = 'svg[viewBox="0 0 114 134"]'
const ONE_TEXT_LINE = 16
const SHELVES = [
  '/app/collection',
  '/app/collection?layout=list',
  '/app/extras',
  '/app/extras?layout=list',
  '/app/profile/favorites',
  '/app/members/Lucas/collection',
  '/app/members/Lucas/collection?layout=list',
  '/app/members/Lucas/extras',
]

test.use({ contextOptions: { reducedMotion: 'reduce' } })

async function firstFrame(page: Page) {
  const box = await page.locator('main').locator(FRAME).first().boundingBox()
  return box && { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width) }
}

async function heightOfFrame(card: Locator) {
  const top = (await card.boundingBox())?.y ?? 0
  return ((await card.locator(FRAME).first().boundingBox())?.y ?? 0) - top
}

for (const address of SHELVES) {
  test(`the first beer lands in the frame that was filling, ${address}`, async ({ page }) => {
    const answer = await openWhileWaiting(page, address)
    await expect(page.locator('main').locator(FRAME).first()).toBeVisible()
    const waiting = await firstFrame(page)
    answer()
    await expect(page.locator('main li').first()).toBeVisible()
    expect(await firstFrame(page)).toEqual(waiting)
  })
}

test('the beers of a friend land next to the frames that were filling', async ({ page }) => {
  const answer = await openWhileWaiting(page, '/app/activity')
  const waitingDay = page.locator('main [aria-hidden] [data-surface="light"]').first()
  await expect(waitingDay).toBeVisible()
  const waiting = await heightOfFrame(waitingDay)
  answer()
  const day = page.getByRole('article').first()
  await expect(day).toBeVisible()
  expect(Math.abs((await heightOfFrame(day)) - waiting)).toBeLessThan(ONE_TEXT_LINE)
})
