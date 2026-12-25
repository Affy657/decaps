import { expect, test } from '@playwright/test'
import { openAsMember } from './account'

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
