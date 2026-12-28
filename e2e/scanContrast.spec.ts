import { expect, test } from '@playwright/test'
import { openAsMember } from './account'
import { findWeakTexts, showWholePage } from './contrast'
import { addUnknownBeer, gained, limitReached, progress, scan } from './scan'

const ANSWERS = [
  {
    heading: 'Nouvelle bière',
    answer: { ...gained, outcome: 'newBeer', beerCount: 19, progress },
  },
  { heading: 'Nouveau format', answer: { ...gained, outcome: 'newFormat', progress } },
  { heading: 'Tu l’as déjà', answer: { ...gained, outcome: 'alreadyOwned' } },
  {
    heading: 'Quel format ?',
    answer: { outcome: 'formatNeeded', beerId: 'sornette', beerName: 'Sornette' },
  },
  { heading: 'Pas encore ajoutée', answer: limitReached },
  { heading: 'Les packs ne comptent pas', answer: { outcome: 'pack' } },
  { heading: 'Nouveau code', answer: { outcome: 'unknownCode' } },
]

test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const { heading, answer } of ANSWERS) {
      test(`every text of "${heading}" stands out from its background`, async ({ page }) => {
        await scan(page, answer)
        await expect(page.getByRole('heading', { name: heading })).toBeVisible()
        await page.waitForLoadState('networkidle')
        await showWholePage(page)
        expect(await findWeakTexts(page)).toEqual([])
      })
    }

    test('every text of the entry of an unknown beer stands out', async ({ page }) => {
      await addUnknownBeer(page)
      await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
      await page.getByLabel('Nom de la bière').fill('cerise')
      await expect(page.getByRole('button', { name: 'Canular Cerise Rouge' })).toBeVisible()
      await showWholePage(page)
      expect(await findWeakTexts(page)).toEqual([])
    })

    test('every text of a wrong typed code stands out', async ({ page }) => {
      await openAsMember(page, '/app/scan')
      await page.getByRole('button', { name: 'Taper le code' }).click()
      await page.getByRole('button', { name: 'Valider le code' }).click()
      await expect(page.getByRole('alert')).toBeVisible()
      await showWholePage(page)
      expect(await findWeakTexts(page)).toEqual([])
    })
  })
}
