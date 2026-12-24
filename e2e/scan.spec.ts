import { expect, test, type Page } from '@playwright/test'
import { openAsMember } from './account'
import { showToCamera } from './camera'
import { findWeakTexts, showWholePage } from './contrast'
import { SAMPLE_COLLECTION } from './sampleCollection'

const CODE = '2000000000015'
const beer = SAMPLE_COLLECTION.beers.find(({ id }) => id === 'la-factice-blonde')
const gained = { beer, format: 'can50', earnedExperience: 10 }
const progress = SAMPLE_COLLECTION.progress
const nextLevel = { experience: 256, level: 6, levelProgress: 0.02, remainingExperience: 59 }

const ANSWERS = [
  {
    heading: 'Nouvelle bière',
    answer: { ...gained, outcome: 'newBeer', beerCount: 19, progress },
  },
  { heading: 'Nouveau format', answer: { ...gained, outcome: 'newFormat', progress } },
  { heading: 'Tu l’as déjà', answer: { beer, format: 'can50', outcome: 'alreadyOwned' } },
  {
    heading: 'Quel format ?',
    answer: { outcome: 'formatNeeded', beerId: 'sornette', beerName: 'Sornette' },
  },
  { heading: 'Les packs ne comptent pas', answer: { outcome: 'pack' } },
  { heading: 'Cette bière n’est pas encore au catalogue', answer: { outcome: 'unknownCode' } },
]

async function scan(page: Page, answer: object) {
  await showToCamera(page, CODE)
  await openAsMember(page, '/app/scan')
  await page.route(/\/api\/me\/scans$/, (route) => route.fulfill({ json: answer }))
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
}

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('a member scans a beer, sees their new level, then their collection', async ({ page }) => {
  await scan(page, { ...gained, outcome: 'newBeer', beerCount: 20, progress: nextLevel })
  await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeVisible()
  await page.getByRole('button', { name: 'Voir mon niveau' }).click()
  await expect(page.getByRole('heading', { name: 'Tu passes au niveau 6' })).toBeVisible()
  await page.getByRole('link', { name: 'Voir ma collection' }).click()
  await expect(page).toHaveURL('/app/collection')
})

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
  })
}
