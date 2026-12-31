import { expect, type Page } from '@playwright/test'
import { CATALOG_BEER, EXTRAS, openAsMember, SENT_BY } from './account'
import { showToCamera } from './camera'
import { SAMPLE_COLLECTION } from './sampleCollection'

export const CODE = '2000000000015'
const SHAMPOO_CODE = '3600542000017'
export const beer = SAMPLE_COLLECTION.beers.find(({ id }) => id === 'la-factice-blonde')
export const gained = {
  beer,
  discovered: false,
  format: 'can50',
  isFormatPicked: false,
  earnedExperience: 25,
  newTraits: { color: 'blonde', style: 'abbey', brand: 'La Factice' },
  experienceGains: SAMPLE_COLLECTION.experienceGains,
  gainedTier: null,
  sentBy: [SENT_BY],
}
export const progress = SAMPLE_COLLECTION.progress
export const nextLevel = {
  experience: progress.experience + gained.earnedExperience,
  level: progress.level + 1,
  levelProgress: 0.05,
  remainingExperience: 95,
  tier: 'silver',
}

export const notOwned = {
  outcome: 'notOwned',
  catalogBeer: CATALOG_BEER,
  discovered: false,
  format: 'can50',
  beerCount: 19,
  earnedExperience: gained.earnedExperience,
  newTraits: gained.newTraits,
  experienceGains: gained.experienceGains,
  gainedTier: null,
  progress,
  nextProgress: progress,
}

export const otherFormatOwned = {
  outcome: 'otherFormatOwned',
  beer,
  format: 'can50',
  earnedExperience: 5,
  gainedTier: null,
  progress,
  nextProgress: progress,
}

const [OWNED_CAN] = EXTRAS
const SENT_CAN = {
  ...OWNED_CAN,
  extra: {
    ...OWNED_CAN?.extra,
    ownPhoto: '/src/features/beers/sample-photos/houblon-fictif-rouge-can50.webp',
  },
}
const notABeer = { outcome: 'notABeer', extra: OWNED_CAN?.extra, owned: null }

export const answerCode = (page: Page, answer: object) =>
  page.route(/\/api\/codes\/\d+$/, (route) => route.fulfill({ json: answer }))

export async function scan(page: Page, answer: object, code = CODE) {
  await showToCamera(page, code)
  await openAsMember(page, '/app/scan')
  await answerCode(page, answer)
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
}

export async function addScanned(page: Page, answer: object) {
  await scan(page, notOwned)
  await page.route(/\/api\/me\/scans$/, (route) => route.fulfill({ json: answer }))
  await page.getByRole('button', { name: 'Ajouter la bière' }).click()
}

export async function advanceSeries(page: Page) {
  await scan(page, { ...notOwned, catalogBeer: { ...CATALOG_BEER, id: beer?.id } })
  await expect(page.getByRole('list', { name: 'Ton album avance' })).toBeVisible()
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
  await expect(page.getByRole('heading', { name: 'Tout doux !' })).toBeVisible()
}

export const unknownCode = { outcome: 'unknownCode', isFirstAddition: false }

export const LOOK_ALIKE = {
  id: 'canular',
  name: 'Canular Cerise',
  color: 'red',
  alcoholByVolume: 4.5,
  alcoholFree: false,
  catalogPhoto: null,
  isToFind: false,
}
const SUGGESTED_TO_FIND = {
  ...LOOK_ALIKE,
  id: 'calembour',
  name: 'Canular Mystère',
  color: null,
  alcoholByVolume: null,
  isToFind: true,
}

export const answerSuggestions = (page: Page, beers: readonly object[]) =>
  page.route(/\/api\/beers\?/, (route) => route.fulfill({ json: beers }))

async function photographFront(page: Page, answer: object) {
  await scan(page, answer)
  await answerSuggestions(page, [])
  await page.route(/\/api\/codes$/, (route) =>
    route.fulfill({
      json: {
        ...gained,
        outcome: 'newBeer',
        beer: {
          ...beer,
          name: 'Bobard Ambré',
          color: null,
          style: null,
          alcoholByVolume: null,
          ownPhotos: [{ format: 'can33', address: '/icon-192.png' }],
        },
        beerCount: 19,
        progress,
      },
    }),
  )
  const shutter = page.getByRole('button', { name: 'Prendre la photo' })
  await expect(shutter).not.toHaveAttribute('aria-busy', 'true')
  await shutter.click()
  await expect(page.getByRole('heading', { name: 'Et le dos ?' })).toBeVisible()
}

export const turnBeerAround = (page: Page) => photographFront(page, unknownCode)

export async function addUnknownBeer(page: Page, answer: object = unknownCode) {
  await photographFront(page, answer)
  await page.getByRole('button', { name: 'Passer' }).click()
}

export async function describeBeer(page: Page) {
  await page.getByLabel('Nom de la bière').fill('Bobard Ambré')
  await page.getByRole('radio', { name: 'Canette' }).check()
  await page.getByRole('radio', { name: '33 cl' }).check()
}

export async function openEntryWithBothSides(page: Page) {
  await turnBeerAround(page)
  await page.getByRole('button', { name: 'Prendre la photo' }).click()
  await expect(page.getByRole('img', { name: 'Ta photo du dos' })).toBeVisible()
}

export async function openEntry(page: Page) {
  await addUnknownBeer(page)
  await describeBeer(page)
}

const askAboutLookAlike = (answer: object) => async (page: Page) => {
  await addUnknownBeer(page, answer)
  await describeBeer(page)
  await answerSuggestions(page, [LOOK_ALIKE])
  await page.getByLabel('Nom de la bière').fill('Canular')
  await expect(page.getByRole('button', { name: /^Canular Cerise/ })).toBeVisible()
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await expect(page.getByRole('dialog', { name: 'C’est celle-ci ?' })).toBeVisible()
}

export const openLookAlike = askAboutLookAlike(unknownCode)
export const openFirstLookAlike = askAboutLookAlike({ ...unknownCode, isFirstAddition: true })

export async function suggestBeers(page: Page) {
  await openEntry(page)
  await answerSuggestions(page, [LOOK_ALIKE, SUGGESTED_TO_FIND])
  await page.getByLabel('Nom de la bière').fill('Canular')
  await expect(page.getByRole('button', { name: 'Canular Mystère' })).toBeVisible()
}

export async function chooseSuggestion(page: Page) {
  await openEntry(page)
  await answerSuggestions(page, [LOOK_ALIKE])
  await page.getByLabel('Nom de la bière').fill('Canular')
  await page.getByRole('button', { name: /^Canular Cerise/ }).click()
  await expect(page.getByLabel('Version')).toBeHidden()
}

export async function sendFirstBeer(page: Page) {
  await addUnknownBeer(page, { ...unknownCode, isFirstAddition: true })
  await describeBeer(page)
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await expect(page.getByRole('dialog', { name: 'Tout est juste ?' })).toBeVisible()
}

export async function scanCan(page: Page) {
  await scan(page, notABeer)
  await expect(page.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeVisible()
}

export async function scanShampoo(page: Page) {
  await scan(page, unknownCode, SHAMPOO_CODE)
  await expect(page.getByRole('heading', { name: 'Ça va mousser' })).toBeVisible()
}

export async function scanOwnedCan(page: Page) {
  await scan(page, { ...notABeer, owned: OWNED_CAN })
  await expect(page.getByRole('heading', { name: 'Toujours pas une bière' })).toBeVisible()
}

export async function openCanEntry(page: Page) {
  await addUnknownBeer(page)
  await page.getByRole('button', { name: 'Boisson énergisante' }).click()
  await page.getByLabel('Nom de la canette').fill('Turbo Mouette Citron')
  await page.getByRole('radio', { name: '25 cl' }).check()
}

export async function sendCan(page: Page) {
  await openCanEntry(page)
  await page.route(/\/api\/me\/extras$/, (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ json: { ...notABeer, extra: SENT_CAN.extra, owned: SENT_CAN } })
      : route.fallback(),
  )
  await page.getByRole('button', { name: /^Ajouter à mes hors/ }).click()
  await expect(page.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeVisible()
  await expect(page.getByText(/on vérifie sa fiche/)).toBeVisible()
}

export async function attachCode(page: Page, answer: object) {
  await chooseSuggestion(page)
  await page.route(/\/api\/codes$/, (route) => route.fulfill({ json: answer }))
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
}

async function openAddition(page: Page, answer: object) {
  await scan(page, answer)
  await expect(page.getByRole('button', { name: /^Ajouter (la bière|le format)$/ })).toBeVisible()
}

export const openNotOwned = (page: Page) => openAddition(page, notOwned)
export const openWithoutFormat = (page: Page) => openAddition(page, { ...notOwned, format: null })
export const openOtherFormatOwned = (page: Page) => openAddition(page, otherFormatOwned)
