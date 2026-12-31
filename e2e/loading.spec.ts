import { expect, test, type Locator, type Page } from '@playwright/test'
import { answerAdmin } from './admin'
import { answerVisitor, openWhileWaiting } from './account'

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

const GHOSTS = '[class*="_ghosts_"]'
const ROW = '[class*="_row_"]'
const PLACE = '[class*="_link_"]'
const ROWS = {
  '/app/notifications': ROW,
  '/app/friends': PLACE,
  '/app/friends/world': PLACE,
  '/app/friends/search?username=luc': ROW,
  '/app/friends/following': ROW,
  '/app/friends/followers': ROW,
  '/app/members/Manon': '[class*="_figure_"]',
  '/app/profile/sent-beers': ROW,
  '/app/settings/devices': 'li',
  '/app/settings/blocked': ROW,
  '/app/settings/data': ROW,
  '/app/settings/notifications': '[class*="_kinds_"]',
}
const CRATE = '[class*="_crate_"]'
const COASTER = '[class*="_coaster_"]'
const FIGURE = '[class*="_figure_"]'
const SERIES_REQUEST = /\/api\/series$/
const BREWERY_REQUEST = /\/api\/breweries\/factice$/
const LANDINGS = [
  { what: 'my level', address: '/app/profile', shape: '[class*="_level_"]' },
  { what: 'my first figure', address: '/app/profile', shape: FIGURE },
  { what: 'my first favorite', address: '/app/profile', shape: FRAME },
  { what: 'the first crate', address: '/app/series', shape: CRATE },
  { what: 'the first crate of a category', address: '/app/series?category=theme', shape: CRATE },
  { what: 'the first crate of a friend', address: '/app/members/Lucas/series', shape: CRATE },
  {
    what: 'the first beer of a series',
    address: '/app/series/liars',
    shape: FRAME,
    known: SERIES_REQUEST,
  },
  { what: 'the first brewery', address: '/app/breweries', shape: COASTER },
  {
    what: 'the first beer of a brewery',
    address: '/app/breweries/factice',
    shape: FRAME,
    known: BREWERY_REQUEST,
  },
  { what: 'the list of the countries', address: '/app/map', shape: '[class*="_country_"]' },
]

const SECOND_CHECK_REQUEST = /\/api\/admin\/second-check$/
const FIELD = '[class*="_field_"]'
const FRAMES = '[class*="_frames_"]'
const ADMIN_LANDINGS = [
  { what: 'the first waiting beer', address: '/app/admin/reviews', shape: ROW },
  {
    what: 'the first beer found',
    address: '/app/admin/codes/02000000000909?beer=la-factice&name=La+Factice&search=fac',
    shape: ROW,
  },
  { what: 'the beer to check', address: '/app/admin/reviews/photo', shape: FRAME },
  {
    what: 'the member to answer',
    address: '/app/admin/feedback/received-idea',
    shape: '[class*="_badge_"]',
  },
  { what: 'a known beer', address: '/app/admin/beers/la-factice', shape: FRAME },
  { what: 'a brewery', address: '/app/admin/breweries/brasserie-de-la-factice', shape: FIELD },
  {
    what: 'the pair to merge',
    address: '/app/admin/merge?beer=la-factice&name=La+Factice&other=factice&otherName=Factice',
    shape: FRAMES,
  },
  { what: 'the member', address: '/app/admin/members/Lucas', shape: '[class*="_head_"]' },
  { what: 'the first week', address: '/app/admin/usage', shape: '[class*="_weeks_"]' },
  { what: 'the access', address: '/app/admin/assistant', shape: '[class*="_access_"]' },
]

const DAY_OF_THE_SAMPLES = '2026-12-28T12:00:00Z'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test.beforeEach(({ page }) => page.clock.setFixedTime(DAY_OF_THE_SAMPLES))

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

async function placeOf(page: Page, shape: string) {
  const place = { top: 0, height: 0 }
  await expect(async () => {
    const box = await page.locator(shape).first().boundingBox({ timeout: 1000 })
    expect(box).not.toBeNull()
    place.top = Math.round(box?.y ?? 0)
    place.height = box?.height ?? 0
  }).toPass()
  return place
}

type Waiting = { readonly address: string; readonly row: string; readonly known?: RegExp }

async function expectRowsToStay(page: Page, { address, row, known }: Waiting) {
  const answer = await openWhileWaiting(page, address, { known })
  const waiting = await placeOf(page, `main ${GHOSTS} ${row}`)
  answer()
  await expect(page.locator(GHOSTS)).toHaveCount(0)
  const landed = await placeOf(page, `main > :last-child ${row}`)
  expect(landed.top).toBe(waiting.top)
  expect(Math.abs(landed.height - waiting.height)).toBeLessThan(ONE_TEXT_LINE)
}

for (const [address, row] of Object.entries(ROWS)) {
  test(`the first row lands on the one that was waiting, ${address}`, async ({ page }) => {
    await expectRowsToStay(page, { address, row })
  })
}

type Landing = {
  readonly what: string
  readonly address: string
  readonly shape: string
  readonly known?: RegExp
}

function testLanding(landing: Landing, answerAll?: (page: Page) => Promise<void>) {
  const { what, address, shape, known } = landing
  test(`${what} lands where it was waiting, ${address}`, async ({ page }) => {
    const answer = await openWhileWaiting(page, address, { known, answerAll })
    await expect(page.locator(GHOSTS).first()).toBeAttached()
    const waiting = await placeOf(page, `main ${shape}`)
    answer()
    await expect(page.locator(GHOSTS)).toHaveCount(0)
    const landed = await placeOf(page, `main ${shape}`)
    expect(Math.abs(landed.top - waiting.top)).toBeLessThan(ONE_TEXT_LINE)
    expect(Math.abs(landed.height - waiting.height)).toBeLessThan(ONE_TEXT_LINE)
  })
}

for (const landing of LANDINGS) testLanding(landing)
testLanding({ what: 'the admin', address: '/app/admin/reviews', shape: ROW }, answerAdmin)
for (const landing of ADMIN_LANDINGS) {
  testLanding({ known: SECOND_CHECK_REQUEST, ...landing }, answerAdmin)
}

test('a long list of common beers keeps the place of its search', async ({ page }) => {
  await expectRowsToStay(page, {
    address: '/app/members/Lucas/comparison/beers',
    row: ROW,
    known: /\/api\/members\/Lucas$/,
  })
})

test('an invitation lands where it was waiting', async ({ page }) => {
  const answer = await openWhileWaiting(page, '/Lucas', { answerAll: answerVisitor })
  const title = page.getByRole('heading', { name: 'Lucas t’invite' })
  await expect(title).toBeVisible()
  const waiting = await title.boundingBox()
  answer()
  await expect(page.locator(GHOSTS)).toHaveCount(0)
  expect(await title.boundingBox()).toEqual(waiting)
})

test('the page of a beer keeps the place of its foam', async ({ page }) => {
  const answer = await openWhileWaiting(page, '/app/collection/sornette')
  const panel = page.locator('main > [class*="_panel_"]')
  await expect(page.locator(GHOSTS)).toBeVisible()
  const waiting = await panel.boundingBox()
  answer()
  await expect(page.getByRole('heading', { name: 'Sornette' })).toBeVisible()
  const landed = await panel.boundingBox()
  expect(Math.abs((landed?.y ?? 0) - (waiting?.y ?? 0))).toBeLessThan(ONE_TEXT_LINE)
})
