import type { Page } from '@playwright/test'
import { answerMember } from './account'
import { showToCamera } from './camera'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { CODE } from './scan'

const BEER = '/app/collection/never-photographed'
const PHOTO = `${BEER}/photo`
const PARTY_LIGHT = 'rgb(60, 30, 170)'

async function openWithoutPhoto(page: Page, address: string, background = 'white') {
  const [sample, ...others] = SAMPLE_COLLECTION.beers
  const beer = {
    ...sample,
    id: 'never-photographed',
    name: 'Calembredaine Rousse',
    awaitsPhoto: true,
  }
  await showToCamera(page, CODE, { background })
  await answerMember(page)
  await page.route(/\/api\/me\/collection$/, (route) =>
    route.fulfill({ json: { ...SAMPLE_COLLECTION, beers: [beer, ...others] } }),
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

export async function takePoorPhoto(page: Page) {
  await page.getByRole('status').filter({ hasText: 'Lumière colorée' }).waitFor()
  await shootBeer(page)
  await page.getByRole('heading', { name: 'Ambiance boîte de nuit' }).waitFor()
}

async function sendPhoto(page: Page) {
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.getByRole('heading', { name: 'Merci pour la photo !' }).waitFor()
}

export const BEER_PHOTO_SCREENS = [
  { address: BEER, name: 'a beer without a photo', open: openWithoutPhoto },
  {
    address: PHOTO,
    name: 'taking its photo',
    open: (page: Page, address: string) => openWithoutPhoto(page, address),
  },
  {
    address: PHOTO,
    name: 'checking its photo',
    open: async (page: Page, address: string) => {
      await openWithoutPhoto(page, address)
      await takePhoto(page)
    },
  },
  {
    address: PHOTO,
    name: 'taking its photo again',
    open: async (page: Page, address: string) => {
      await openWithoutPhoto(page, address, PARTY_LIGHT)
      await takePoorPhoto(page)
    },
  },
  {
    address: PHOTO,
    name: 'sending its photo',
    open: async (page: Page, address: string) => {
      await openWithoutPhoto(page, address)
      await takePhoto(page)
      await sendPhoto(page)
    },
  },
]
