import type { Page } from '@playwright/test'
import { answerMember, openAsMember } from './account'
import { showToCamera } from './camera'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { attachCode, CODE, progress } from './scan'

const BEER = '/app/collection/never-photographed'
const PHOTO = `${BEER}/formats/can50/photo`
export const CAN_PICTURE = '/src/features/beers/sample-photos/houblon-fictif-rouge-can50.webp'
const CHANGE = '/app/collection/sornette/change'
const PARTY_LIGHT = 'rgb(60, 30, 170)'

const [SAMPLE, ...OTHERS] = SAMPLE_COLLECTION.beers
const WITHOUT_PHOTO = {
  ...SAMPLE,
  id: 'never-photographed',
  name: 'Calembredaine Rousse',
  missingPhotos: ['can50'],
}
const [CAN] = SAMPLE.formats
const WITH_A_PHOTO_TO_RETAKE = {
  ...WITHOUT_PHOTO,
  ownPhotos: [{ format: 'can50', address: CAN_PICTURE }],
}
const WITH_ITS_CAN_PHOTOGRAPHED = {
  ...WITHOUT_PHOTO,
  formats: [CAN, { ...CAN, format: 'bottle33' }],
  ownPhotos: [{ format: 'can50', address: CAN_PICTURE }],
  missingPhotos: ['bottle33'],
}

async function openBeer(
  page: Page,
  address: string,
  { beer = WITHOUT_PHOTO, background = 'white' }: { beer?: object; background?: string } = {},
) {
  await showToCamera(page, CODE, { background })
  await answerMember(page)
  await page.route(/\/api\/me\/collection$/, (route) =>
    route.fulfill({ json: { ...SAMPLE_COLLECTION, beers: [beer, ...OTHERS] } }),
  )
  await page.goto(address)
}

export async function shootBeer(page: Page) {
  const shutter = page.getByRole('button', { name: 'Prendre la photo' })
  await shutter.and(page.locator(':not([aria-busy="true"])')).click()
}

export async function takePhoto(page: Page) {
  await shootBeer(page)
  await page.getByRole('heading', { name: 'Vérifie ta photo' }).waitFor()
}

export async function takeBetterPhoto(page: Page) {
  await page.getByRole('button', { name: 'Photo', exact: true }).click()
  await shootBeer(page)
  await page.getByRole('img', { name: 'Ta photo' }).waitFor()
}

async function openChange(page: Page, address: string, background = 'white') {
  await showToCamera(page, CODE, { background })
  await openAsMember(page, address)
}

export async function takePoorPhoto(page: Page) {
  await page.getByRole('status').filter({ hasText: 'Lumière colorée' }).waitFor()
  await shootBeer(page)
  await page.getByRole('heading', { name: 'Ambiance boîte de nuit' }).waitFor()
}

async function openWhyToRetake(page: Page, address: string) {
  await openBeer(page, address, { beer: WITH_A_PHOTO_TO_RETAKE })
  await page.getByRole('button', { name: 'À reprendre' }).click()
  await page.getByRole('dialog', { name: 'Ta photo est à reprendre' }).waitFor()
}

async function sendPhoto(page: Page) {
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.getByRole('heading', { name: 'Merci pour la photo !' }).waitFor()
}

export const BEER_PHOTO_SCREENS = [
  {
    address: BEER,
    name: 'a beer without a photo',
    open: (page: Page, address: string) => openBeer(page, address),
  },
  {
    address: BEER,
    name: 'a beer whose photo is to take again',
    open: (page: Page, address: string) =>
      openBeer(page, address, { beer: WITH_A_PHOTO_TO_RETAKE }),
  },
  { address: BEER, name: 'why its photo is to take again', open: openWhyToRetake },
  {
    address: `${BEER}?format=bottle33`,
    name: 'a beer with one format without a photo',
    open: async (page: Page) => {
      await openBeer(page, BEER, { beer: WITH_ITS_CAN_PHOTOGRAPHED })
      await page.getByRole('button', { name: 'Bouteille 33 cl' }).click()
      await page.getByRole('link', { name: 'La photo de ce format' }).waitFor()
    },
  },
  {
    address: '/app/scan',
    name: 'a new format without a photo',
    open: async (page: Page) => {
      await attachCode(page, {
        outcome: 'newFormat',
        beer: WITH_ITS_CAN_PHOTOGRAPHED,
        format: 'bottle33',
        isFormatPicked: false,
        earnedExperience: 5,
        gainedTier: null,
        progress,
      })
      await page.getByRole('link', { name: 'Il manque la photo de ce format' }).waitFor()
    },
  },
  {
    address: PHOTO,
    name: 'taking its photo',
    open: (page: Page, address: string) => openBeer(page, address),
  },
  {
    address: PHOTO,
    name: 'checking its photo',
    open: async (page: Page, address: string) => {
      await openBeer(page, address)
      await takePhoto(page)
    },
  },
  {
    address: PHOTO,
    name: 'taking its photo again',
    open: async (page: Page, address: string) => {
      await openBeer(page, address, { background: PARTY_LIGHT })
      await takePoorPhoto(page)
    },
  },
  {
    address: PHOTO,
    name: 'sending its photo',
    open: async (page: Page, address: string) => {
      await openBeer(page, address)
      await takePhoto(page)
      await sendPhoto(page)
    },
  },
  {
    address: CHANGE,
    name: 'taking a better photo',
    open: async (page: Page, address: string) => {
      await openChange(page, address)
      await page.getByRole('button', { name: 'Photo', exact: true }).click()
      await page.getByRole('heading', { name: 'La nouvelle photo' }).waitFor()
    },
  },
  {
    address: CHANGE,
    name: 'a better photo among other changes',
    open: async (page: Page, address: string) => {
      await openChange(page, address)
      await page.getByRole('button', { name: 'Degré', exact: true }).click()
      await takeBetterPhoto(page)
    },
  },
  {
    address: CHANGE,
    name: 'a better photo that is poor',
    open: async (page: Page, address: string) => {
      await openChange(page, address, PARTY_LIGHT)
      await page.getByRole('button', { name: 'Photo', exact: true }).click()
      await takePoorPhoto(page)
    },
  },
]
