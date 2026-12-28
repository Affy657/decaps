import { createHmac } from 'node:crypto'
import { expect, type Page } from '@playwright/test'
import { outputOf, press } from './member'

const FORGET_KEYS =
  'dotnet run --no-build --project apps/api/src/Decaps.Api --no-launch-profile -- forget-admin-keys'
const LOCAL_DATABASE = 'Host=localhost;Port=5433;Database=decaps;Username=decaps;Password=decaps'
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const SECRET = /^[A-Z2-7]{32}$/
const MILLISECONDS_PER_CODE = 30_000
const ONE_MILLION = 1_000_000
const LARGEST_NUMBER = 0x7f_ff_ff_ff

export function forgetAdminKeys(): void {
  outputOf(FORGET_KEYS, { ConnectionStrings__Decaps: LOCAL_DATABASE })
}

function bytesOf(secret: string): Buffer {
  const bits = Array.from(secret, (letter) =>
    ALPHABET.indexOf(letter).toString(2).padStart(5, '0'),
  ).join('')
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)))
}

function codeOf(secret: string, now = Date.now()): string {
  const step = Buffer.alloc(8)
  step.writeBigUInt64BE(BigInt(Math.floor(now / MILLISECONDS_PER_CODE)))
  const hash = createHmac('sha256', bytesOf(secret)).update(step).digest()
  const start = (hash.at(-1) ?? 0) % 16
  const number = hash.readUInt32BE(start) & LARGEST_NUMBER
  return String(number % ONE_MILLION).padStart(6, '0')
}

export async function setSecondCheckUp(page: Page): Promise<void> {
  await page.goto('/app/admin/reviews')
  await press(page, 'Commencer')
  const secret = (await page.getByText(SECRET).textContent()) ?? ''
  await page.getByLabel('Code de ton appli').fill(codeOf(secret))
  await expect(page.getByRole('listitem').filter({ hasText: /^\w{5}-\w{5}$/ })).toHaveCount(10)
  await press(page, 'Je les ai gardés')
  await expect(page.getByRole('heading', { name: 'À faire', level: 1 })).toBeVisible()
}
