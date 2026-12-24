import type { Page } from '@playwright/test'
import { SAMPLE_COLLECTION } from './sampleCollection'

const API_REQUEST = /^https?:\/\/[^/]+\/api\//
const PROFILE_REQUEST = /\/api\/me$/
const COLLECTION_REQUEST = /\/api\/me\/collection$/
const BEER_REQUEST = /\/api\/beers\/[^/]+$/
export const PROFILE = {
  username: 'Adrien',
  badgeColor: 'green',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
}

const CATALOG_BEER = {
  id: 'beer-of-a-friend',
  name: 'Canular Cerise',
  brand: 'Canular',
  variant: 'Cerise',
  style: 'fruit',
  color: 'red',
  alcoholByVolume: 4.5,
  catalogPhoto: null,
  friends: [
    { username: 'Lucas', badgeColor: 'green', photo: null, formats: ['bottle33'], rating: 4.5 },
    { username: 'Manon', badgeColor: 'amber', photo: null, formats: ['can50'], rating: null },
  ],
}

export async function answerCollection(page: Page): Promise<void> {
  await page.route(COLLECTION_REQUEST, (route) => route.fulfill({ json: SAMPLE_COLLECTION }))
}

export async function answerMember(page: Page): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ status: 204 }))
  await page.route(PROFILE_REQUEST, (route) => route.fulfill({ json: PROFILE }))
  await page.route(BEER_REQUEST, (route) => route.fulfill({ json: CATALOG_BEER }))
  await answerCollection(page)
}

export async function openAsMember(page: Page, address: string): Promise<void> {
  await answerMember(page)
  await page.goto(address)
}

export async function openAsVisitor(page: Page, address: string): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ status: 401, json: {} }))
  await page.goto(address)
}

export async function openWithoutServer(page: Page, address: string): Promise<void> {
  await page.route(API_REQUEST, (route) => route.abort())
  await page.goto(address)
}

export async function withoutNetwork(page: Page): Promise<void> {
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { value: false }))
}

export async function openWithoutNetwork(page: Page, address: string): Promise<void> {
  await withoutNetwork(page)
  await page.goto(address)
}

export async function startSigningIn(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const now = Date.now()
    localStorage.setItem(
      'pending-code',
      JSON.stringify({ email: 'prenom@exemple.fr', sentAt: now }),
    )
    localStorage.setItem('sign-up', String(now))
  })
}
