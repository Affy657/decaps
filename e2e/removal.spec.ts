import { expect, test, type Page } from '@playwright/test'
import { openAsMember } from './account'
import { findWeakTexts, showWholePage } from './contrast'
import { SAMPLE_COLLECTION } from './sampleCollection'

const BEER = 'la-factice-ambree'

async function openBeer(page: Page) {
  const removed = new Set<string>()
  await openAsMember(page, `/app/collection/${BEER}`)
  await page.route(/\/api\/me\/collection$/, (route) => {
    const beers = SAMPLE_COLLECTION.beers.filter(({ id }) => !removed.has(id))
    return route.fulfill({ json: { ...SAMPLE_COLLECTION, beers } })
  })
  await page.route(new RegExp(`/api/me/collection/${BEER}(/restore)?$`), (route) => {
    if (route.request().method() === 'DELETE') removed.add(BEER)
    else removed.delete(BEER)
    return route.fulfill({ status: 204 })
  })
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Que veux-tu supprimer ?' })).toBeVisible()
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } })

    test('a member removes a beer, then takes it back', async ({ page }) => {
      await openBeer(page)
      await showWholePage(page)
      expect(await findWeakTexts(page, 'dialog[open]')).toEqual([])
      await page.getByRole('button', { name: 'Supprimer toute la bière' }).click()
      await expect(page.getByRole('heading', { name: '18 bières' })).toBeVisible()
      await expect(page.getByRole('status')).toContainText('La Factice Ambrée est supprimée')
      await expect(page.locator('output')).toHaveCSS('opacity', '1')
      expect(await findWeakTexts(page, 'output')).toEqual([])
      await page.getByRole('button', { name: 'Annuler' }).click()
      await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
      await expect(page.getByRole('status')).toBeHidden()
    })
  })
}

test('the end of the page stays above a notice', async ({ page }) => {
  await openAsMember(page, `/app/collection/${BEER}`)
  await page.route(`**/api/me/collection/${BEER}/like`, (route) => route.fulfill({ status: 400 }))
  const totals = page.getByRole('list', { name: 'Tous les membres' })
  await page.getByRole('button', { name: 'Aimer cette bière' }).click()
  const notice = page.getByRole('alert')
  await expect(notice).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect
    .poll(async () => {
      const [end, alert] = await Promise.all([totals.boundingBox(), notice.boundingBox()])
      return end !== null && alert !== null && end.y + end.height <= alert.y
    })
    .toBe(true)
})
