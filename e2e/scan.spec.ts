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
  { heading: 'Nouveau code', answer: { outcome: 'unknownCode' } },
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

async function addUnknownBeer(page: Page) {
  await scan(page, { outcome: 'unknownCode' })
  await page.route(/\/api\/beers\?/, (route) =>
    route.fulfill({ json: [{ id: 'canular', name: 'Canular Cerise', color: 'red' }] }),
  )
  await page.route(/\/api\/codes$/, (route) =>
    route.fulfill({
      json: {
        ...gained,
        outcome: 'newBeer',
        beer: { ...beer, name: 'Bobard Ambré', color: null, style: null, alcoholByVolume: null },
        beerCount: 19,
        progress,
      },
    }),
  )
  const shutter = page.getByRole('button', { name: 'Prendre la photo' })
  await expect(shutter).not.toHaveAttribute('aria-busy', 'true')
  await shutter.click()
}

test('a member adds a beer that the catalog does not know', async ({ page }) => {
  await addUnknownBeer(page)
  await page.getByLabel('Nom de la bière').fill('Bobard Ambré')
  await page.getByRole('button', { name: 'Format Choisir' }).click()
  await page.getByRole('radio', { name: '50 cl Canette' }).check()
  await page.getByRole('button', { name: 'Valider ce format' }).click()
  const addition = page.waitForRequest(/\/api\/codes$/)
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()
  const sent = await addition
  expect(sent.headers()['content-type']).toContain('multipart/form-data')
  expect(sent.postDataBuffer()?.toString('latin1')).toMatch(/name="format"\s+can50\s/)
})

test('a member types a code instead of filming it', async ({ page }) => {
  await openAsMember(page, '/app/scan')
  await page.route(/\/api\/me\/scans$/, (route) => route.fulfill({ json: { outcome: 'pack' } }))
  await page.getByRole('button', { name: 'Taper le code' }).click()
  await page.getByRole('textbox', { name: 'Chiffres du code' }).fill(CODE)
  await page.getByRole('button', { name: 'Valider le code' }).click()
  await expect(page.getByRole('heading', { name: 'Les packs ne comptent pas' })).toBeVisible()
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
