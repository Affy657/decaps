import { expect, test } from '@playwright/test'
import { openAsMember } from './account'
import { findWeakTexts, showWholePage } from './contrast'
import {
  addUnknownBeer,
  answerSuggestions,
  gained,
  limitReached,
  LOOK_ALIKE,
  notOwned,
  openLookAlike,
  otherFormatOwned,
  progress,
  scan,
  addScanned,
  scanShampoo,
  unknownCode,
} from './scan'

const LOOKED_UP = [
  { heading: 'Nouvelle bière', answer: notOwned },
  { heading: 'Tu l’as déjà', answer: { ...gained, outcome: 'alreadyOwned' } },
  { heading: 'Nouveau format', answer: otherFormatOwned },
  { heading: 'Quel format ?', answer: { ...notOwned, format: null } },
  { heading: 'Bien tenté !', answer: { outcome: 'pack' } },
  { heading: 'Nouveau code', answer: unknownCode },
]

const ADDED = [
  {
    heading: 'Ajoutée !',
    answer: { ...gained, outcome: 'newBeer', beerCount: 19, progress },
  },
  { heading: 'Format ajouté !', answer: { ...gained, outcome: 'newFormat', progress } },
  { heading: 'Tout doux !', answer: limitReached },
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
      await answerSuggestions(page, [LOOK_ALIKE])
      await page.getByLabel('Degré').fill('fort')
      await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
      await page.getByLabel('Nom de la bière').fill('cerise')
      await expect(page.getByRole('button', { name: /^Canular Cerise Rouge/ })).toBeVisible()
      await showWholePage(page)
      expect(await findWeakTexts(page)).toEqual([])
    })

    test('every text of a beer that looks like the new one stands out', async ({ page }) => {
      await openLookAlike(page)
      expect(await findWeakTexts(page, 'dialog[open]')).toEqual([])
    })

    test('every text about a product that is not a beer stands out', async ({ page }) => {
      await scanShampoo(page)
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
