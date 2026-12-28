import { expect, type Page } from '@playwright/test'
import { CATALOG_BEER, openAsMember, SENT_BY } from './account'
import { showToCamera } from './camera'
import { SAMPLE_COLLECTION } from './sampleCollection'

export const CODE = '2000000000015'
export const beer = SAMPLE_COLLECTION.beers.find(({ id }) => id === 'la-factice-blonde')
export const gained = {
  beer,
  discovered: false,
  format: 'can50',
  isFormatPicked: false,
  earnedExperience: 35,
  newTraits: { color: 'blonde', style: 'abbey', brand: 'La Factice' },
  experienceGains: SAMPLE_COLLECTION.experienceGains,
  gainedTier: null,
  sentBy: [SENT_BY],
}
export const progress = SAMPLE_COLLECTION.progress

export const notOwned = {
  outcome: 'notOwned',
  catalogBeer: CATALOG_BEER,
  format: 'can50',
}

export const otherFormatOwned = { outcome: 'otherFormatOwned', beer, format: 'can50' }

export const answerCode = (page: Page, answer: object) =>
  page.route(/\/api\/codes\/\d+$/, (route) => route.fulfill({ json: answer }))

export async function scan(page: Page, answer: object) {
  await showToCamera(page, CODE)
  await openAsMember(page, '/app/scan')
  await answerCode(page, answer)
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
}

export async function addScanned(page: Page, answer: object) {
  await scan(page, notOwned)
  await page.route(/\/api\/me\/scans$/, (route) => route.fulfill({ json: answer }))
  await page.getByRole('button', { name: 'Ajouter à ma collection' }).click()
}

const scannedBeer = {
  ...beer,
  brand: 'La Factice',
  variant: 'Blonde',
  format: 'can50',
  volumeCentiliters: 50,
}

export const limitReached = {
  outcome: 'limitReached',
  scannedBeer,
  waitSeconds: 5000,
}

export const limitReachedOnNewCode = { ...limitReached, scannedBeer: null }

export const scanOverTheLimit = (answer: object) => async (page: Page) => {
  await addScanned(page, answer)
  await expect(page.getByRole('heading', { name: 'Pas encore ajoutée' })).toBeVisible()
}

export async function addUnknownBeer(page: Page) {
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

async function openAddition(page: Page, answer: object, action: string) {
  await scan(page, answer)
  await expect(page.getByRole('button', { name: action })).toBeVisible()
}

export const openNotOwned = (page: Page) => openAddition(page, notOwned, 'Ajouter à ma collection')

export const openOtherFormatOwned = (page: Page) =>
  openAddition(page, otherFormatOwned, 'Ajouter ce format')
