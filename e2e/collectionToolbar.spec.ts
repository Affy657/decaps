import { expect, test, type Page } from '@playwright/test'
import { openAsMember } from './account'
import { openAtExtremes } from './extremes'
import { SAMPLE_COLLECTION } from './sampleCollection'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('the button of the collection slides away with the quick filters', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  const button = page.getByRole('button', { name: 'Trier et filtrer' })
  await expect(button).toBeInViewport()
  const filters = page.getByRole('group', { name: 'Filtres rapides' })
  await filters.getByRole('button').last().scrollIntoViewIfNeeded()
  await expect(filters.getByRole('button').last()).toBeInViewport({ ratio: 1 })
  await expect(button).not.toBeInViewport()
  await expect(page.getByRole('button', { name: 'Chercher une bière' })).toBeInViewport()
})

for (const width of [320, 360, 430]) {
  test(`the beers and the formats hold on one line, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await openAtExtremes(page, '/app/collection')
    const beers = await page.getByRole('heading', { level: 1 }).boundingBox()
    const formats = await page.getByText(/ formats$/).boundingBox()
    expect(formats?.x).toBeGreaterThan((beers?.x ?? 0) + (beers?.width ?? 0))
  })
}

test('a format of the profile opens the collection on the beers that come in it', async ({
  page,
}) => {
  await openAsMember(page, '/app/profile')
  await page.getByRole('button', { name: /formats$/ }).click()
  await page.getByRole('link', { name: /33 cl Bouteille \d/ }).click()
  await expect(page).toHaveURL('/app/collection?filters=bottle33')
  const format = page.getByRole('group', { name: 'Format' }).getByRole('button')
  await expect(format).toBeInViewport({ ratio: 1 })
  await format.click()
  await expect(format).toHaveCount(0)
})

async function openWithSeries(page: Page, title = 'Caisse') {
  const series = Array.from({ length: 20 }, (_, place) => ({
    id: `series-${place}`,
    category: place < 6 ? 'brand' : 'theme',
    title: { french: `${title} ${place}`, english: `${title} ${place}` },
    story: null,
    beers: SAMPLE_COLLECTION.beers.slice(0, 2).map(({ id, name, color }) => ({
      id,
      name,
      color,
      format: 'can50',
      catalogPhoto: null,
    })),
  }))
  await openAsMember(page, '/app/profile')
  await page.route(/\/api\/series$/, (route) => route.fulfill({ json: series }))
}

for (const address of ['/app/series', '/app/series?category=theme']) {
  test(`the title of ${address} holds on one line on the smallest phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await openWithSeries(page)
    await page.goto(address)
    const title = page.getByRole('heading', { level: 1 })
    await expect(title).toHaveText(address === '/app/series' ? 'Albums' : 'Thèmes')
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    const lines = await title.evaluate((heading) => {
      const words = document.createRange()
      words.selectNodeContents(heading)
      return new Set([...words.getClientRects()].map(({ bottom }) => Math.round(bottom))).size
    })
    expect(lines).toBe(1)
  })
}

test('a wide name of ten letters stays whole on its crate', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await openWithSeries(page, 'Desperados')
  await page.goto('/app/series')
  const lines = await page.getByText('Desperados 0').evaluate(({ firstChild }) => {
    const name = document.createRange()
    if (firstChild === null) return 0
    name.setStart(firstChild, 0)
    name.setEnd(firstChild, 'Desperados'.length)
    return name.getClientRects().length
  })
  expect(lines).toBe(1)
})

test('a shelf opens its category, which finds its place again', async ({ page }) => {
  await openWithSeries(page)
  await page.goto('/app/series')
  await page.getByRole('link', { name: 'Thèmes, 14 complets' }).click()
  await expect(page).toHaveURL('/app/series?category=theme')

  await page.getByRole('link', { name: 'Caisse 19' }).click()
  await expect(page.getByRole('heading', { name: 'Caisse 19' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('link', { name: 'Caisse 19' })).toBeInViewport()

  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('heading', { name: 'Albums', level: 1 })).toBeVisible()
})
