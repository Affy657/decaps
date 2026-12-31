import { execSync } from 'node:child_process'
import { randomInt, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, type APIRequestContext, type Page } from '@playwright/test'

const INVITATION = 'development-invitation'
const LANGUAGE = 'french'
const READ_LOGS = 'pnpm --silent aspire logs api --non-interactive --format Json'
const ONE_HUNDRED_MEGABYTES = 100_000_000
const PROFILE_PHOTO_SIDE = 480
const PHOTO = {
  name: 'beer.webp',
  mimeType: 'image/webp',
  buffer: readFileSync('apps/web/src/features/beers/sample-photos/postiche-can50.webp'),
}

export const ADMIN_EMAIL = 'admin@example.com'
export const ADMIN_STATE = 'test-results/journeys/admin.json'
export const MEMBER_STATE = 'test-results/journeys/member.json'
export const BARCODE = '2000000000015'

export const outputOf = (command: string, environment = {}) =>
  execSync(command, {
    encoding: 'utf8',
    maxBuffer: ONE_HUNDRED_MEGABYTES,
    env: { ...process.env, ...environment },
  })

export const newName = (start: string) => `${start}${randomInt(1_000_000, 9_999_999)}`

export function newBarcode(): string {
  const digits = `29${randomInt(1_000_000_000, 9_999_999_999)}`
  const sum = Array.from(digits, Number).reduce(
    (total, digit, index) => total + digit * (index % 2 ? 3 : 1),
    0,
  )
  return `${digits}${(10 - (sum % 10)) % 10}`
}

export const findCodesIn = (log: string, end = '') =>
  Array.from(
    log.matchAll(new RegExp(String.raw`Sign-in code: (\d{6})${end}`, 'g')),
    ([, code]) => code ?? '',
  )

const findCodesFor = (email: string) => findCodesIn(outputOf(READ_LOGS), ` for ${email}`)

export async function readSignInCode(
  email: string,
  past: string[] = [],
  findCodes = findCodesFor,
): Promise<string> {
  let codes = past
  await expect(() => {
    codes = findCodes(email)
    expect(codes.length, `the log of the API holds a new code for ${email}`).toBeGreaterThan(
      past.length,
    )
  }).toPass({ timeout: 20_000 })
  return codes.at(-1) ?? ''
}

async function send(request: APIRequestContext, address: string, body: object) {
  const response = await request.post(address, body)
  expect(response.ok(), `${address} answered ${response.status()}`).toBe(true)
  return response
}

export async function openSession(
  request: APIRequestContext,
  email: string,
  findCodes = findCodesFor,
): Promise<boolean> {
  const past = findCodes(email)
  await send(request, '/api/auth/codes', {
    data: { email, language: LANGUAGE, invitation: INVITATION },
  })
  const code = await readSignInCode(email, past, findCodes)
  const session = await send(request, '/api/auth/sessions', { data: { email, code } })
  const { profileNeeded } = await session.json()
  return profileNeeded
}

export async function createProfile(request: APIRequestContext, username: string): Promise<void> {
  await send(request, '/api/me', {
    data: { username, badgeColor: 'green', language: LANGUAGE, adultConfirmed: true },
  })
}

export async function signUp(page: Page, start: string): Promise<string> {
  const username = newName(start)
  await openSession(page.request, `${username.toLowerCase()}@example.com`)
  await createProfile(page.request, username)
  return username
}

export async function recordScan(request: APIRequestContext, barcode: string): Promise<void> {
  await send(request, '/api/me/scans', {
    data: { scanId: randomUUID(), gtin: `0${barcode}`, format: null },
  })
}

export async function addBeer(request: APIRequestContext, name: string): Promise<void> {
  await send(request, '/api/codes', {
    multipart: {
      scanId: randomUUID(),
      gtin: `0${newBarcode()}`,
      format: 'can50',
      name,
      photo: PHOTO,
    },
  })
}

export const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click()

export async function photographUnknownCode(page: Page) {
  await page.goto('/app/scan')
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
  const shutter = page.getByRole('button', { name: 'Prendre la photo' })
  await expect(shutter).not.toHaveAttribute('aria-busy', 'true')
  await shutter.click()
  await expect(page.getByRole('heading', { name: 'Et le dos ?' })).toBeVisible()
}

export async function openChange(page: Page, beer: string) {
  await page.goto('/app/collection')
  await page.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('link', { name: 'Proposer un changement' }).click()
}

export async function sendChange(page: Page) {
  await press(page, 'Envoyer')
  await press(page, 'J’ai vérifié, j’envoie')
  await expect(page.getByRole('heading', { name: 'Merci' })).toBeVisible()
}

const drawPhoto = (page: Page) =>
  page.evaluate((side) => {
    const canvas = document.createElement('canvas')
    canvas.width = side
    canvas.height = side
    canvas.getContext('2d')?.fillRect(0, 0, side, side)
    return canvas.toDataURL('image/jpeg').split(',')[1] ?? ''
  }, PROFILE_PHOTO_SIDE)

export async function showPhoto(page: Page): Promise<void> {
  const buffer = Buffer.from(await drawPhoto(page), 'base64')
  const response = await page.request.put('/api/me/photo', {
    multipart: { photo: { name: 'photo.jpg', mimeType: 'image/jpeg', buffer } },
  })
  expect(response.ok(), `the photo answered ${response.status()}`).toBe(true)
}

export async function reportPhoto(request: APIRequestContext, username: string): Promise<void> {
  await send(request, `/api/members/${username}/reports`, { data: { subject: 'photo' } })
}

export async function readCollection(request: APIRequestContext): Promise<unknown[]> {
  const response = await request.get('/api/me/collection')
  const { beers } = await response.json()
  return beers
}
