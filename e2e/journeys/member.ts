import { execSync } from 'node:child_process'
import { randomInt, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, type APIRequestContext, type Page } from '@playwright/test'

const INVITATION = 'development-invitation'
const LANGUAGE = 'french'
const READ_LOGS = 'pnpm --silent aspire logs api --non-interactive --format Json'
const ONE_HUNDRED_MEGABYTES = 100_000_000
const PHOTO = {
  name: 'beer.webp',
  mimeType: 'image/webp',
  buffer: readFileSync('apps/web/src/features/beers/sample-photos/postiche-can50.webp'),
}

export const ADMIN_EMAIL = 'admin@example.com'
export const ADMIN_STATE = 'test-results/journeys/admin.json'

const outputOf = (command: string) =>
  execSync(command, { encoding: 'utf8', maxBuffer: ONE_HUNDRED_MEGABYTES })

export const newName = (start: string) => `${start}${randomInt(1_000_000, 9_999_999)}`

export function newBarcode(): string {
  const digits = `29${randomInt(1_000_000_000, 9_999_999_999)}`
  const sum = Array.from(digits, Number).reduce(
    (total, digit, index) => total + digit * (index % 2 ? 3 : 1),
    0,
  )
  return `${digits}${(10 - (sum % 10)) % 10}`
}

export async function readSignInCode(email: string): Promise<string> {
  const line = new RegExp(String.raw`Sign-in code: (\d{6}) for ${email}`, 'g')
  let code: string | undefined
  await expect(() => {
    code = [...outputOf(READ_LOGS).matchAll(line)].at(-1)?.[1]
    expect(code, `the log of the API holds a code for ${email}`).toBeDefined()
  }).toPass({ timeout: 20_000 })
  return code ?? ''
}

async function send(request: APIRequestContext, address: string, body: object) {
  const response = await request.post(address, body)
  expect(response.ok(), `${address} answered ${response.status()}`).toBe(true)
  return response
}

export async function openSession(request: APIRequestContext, email: string): Promise<boolean> {
  await send(request, '/api/auth/codes', {
    data: { email, language: LANGUAGE, invitation: INVITATION },
  })
  const code = await readSignInCode(email)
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

export async function recordScan(page: Page, barcode: string): Promise<void> {
  await send(page.request, '/api/me/scans', {
    data: { scanId: randomUUID(), gtin: `0${barcode}`, format: null },
  })
}

export async function addBeer(page: Page, name: string): Promise<void> {
  await send(page.request, '/api/codes', {
    multipart: {
      scanId: randomUUID(),
      gtin: `0${newBarcode()}`,
      format: 'can50',
      name,
      photo: PHOTO,
    },
  })
}
