import { expect, test } from '@playwright/test'
import { openAsMember } from './account'
import { SAMPLE_COLLECTION } from './sampleCollection'

test('the buttons of the collection slide away with the colors', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  const buttons = [
    page.getByRole('button', { name: 'Chercher une bière' }),
    page.getByRole('button', { name: 'Affichage et tri' }),
    page.getByRole('button', { name: 'Filtrer', exact: true }),
  ]
  for (const button of buttons) await expect(button).toBeInViewport()
  const colors = page.getByRole('group', { name: 'Couleurs' })
  await colors.getByRole('button').last().scrollIntoViewIfNeeded()
  await expect(colors.getByRole('button').last()).toBeInViewport({ ratio: 1 })
  for (const button of buttons) await expect(button).not.toBeInViewport()
})

test('a format of the profile opens the collection on the beers that come in it', async ({
  page,
}) => {
  await openAsMember(page, '/app/profile')
  await page.getByRole('link', { name: /33 cl Bouteille \d/ }).click()
  await expect(page).toHaveURL('/app/collection?filters=bottle33')
  const format = page.getByRole('group', { name: 'Format' }).getByRole('button')
  await expect(format).toBeInViewport({ ratio: 1 })
  await format.click()
  await expect(format).toHaveCount(0)
})

test('the series open on their category, in sight, and leave the page where it was', async ({
  page,
}) => {
  const series = Array.from({ length: 40 }, (_, place) => ({
    id: `series-${place}`,
    category: place < 13 ? 'brand' : 'theme',
    title: { french: `Caisse ${place}`, english: `Crate ${place}` },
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
  await page.goto('/app/series?category=theme')
  const chosen = page.getByRole('button', { name: 'Thèmes 27', pressed: true })
  await expect(chosen).toBeInViewport({ ratio: 1 })

  await page.getByRole('link', { name: 'Caisse 39' }).click()
  await expect(page).toHaveURL('/app/series/series-39')
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('link', { name: 'Caisse 39' })).toBeInViewport()
  await page.evaluate(() => scrollTo(0, 0))
  await expect(chosen).toBeInViewport({ ratio: 1 })
})
