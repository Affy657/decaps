import { expect, test } from '@playwright/test'
import { openAsMember } from './account'
import { findWeakTexts, showWholePage } from './contrast'
import {
  addUnknownBeer,
  gained,
  limitReached,
  notOwned,
  otherFormatOwned,
  progress,
  scan,
  addScanned,
} from './scan'

const LOOKED_UP = [
  { heading: 'Tu ne l’as pas', answer: notOwned },
  { heading: 'Tu l’as déjà', answer: { ...gained, outcome: 'alreadyOwned' } },
  { heading: 'Pas encore en canette 50 cl', answer: otherFormatOwned },
  { heading: 'Les packs ne comptent pas', answer: { outcome: 'pack' } },
  { heading: 'Nouveau code', answer: { outcome: 'unknownCode' } },
]

const ADDED = [
  {
    heading: 'Nouvelle bière',
    answer: { ...gained, outcome: 'newBeer', beerCount: 19, progress },
  },
  { heading: 'Nouveau format', answer: { ...gained, outcome: 'newFormat', progress } },
  {
    heading: 'Quel format ?',
    answer: { outcome: 'formatNeeded', beerId: 'sornette', beerName: 'Sornette' },
  },
  { heading: 'Pas encore ajoutée', answer: limitReached },
]

test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const [open, screens] of [
      [scan, LOOKED_UP],
      [addScanned, ADDED],
    ] as const) {
      for (const { heading, answer } of screens) {
        test(`every text of "${heading}" stands out from its background`, async ({ page }) => {
          await open(page, answer)
          await expect(page.getByText(heading, { exact: true }).first()).toBeVisible()
          await page.waitForLoadState('networkidle')
          await showWholePage(page)
          expect(await findWeakTexts(page)).toEqual([])
        })
      }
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
