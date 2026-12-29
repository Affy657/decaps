import { expect, type Page } from '@playwright/test'
import { openAsAdmin } from './admin'

const BOARD = '/app/admin/reviews'
const SECRET = 'MWMW'.repeat(8)
const SECOND_CHECK = '/api/admin/second-check'

export const KEY_ADDRESS = `otpauth://totp/Decaps:NomLePlusLong12345678?secret=${SECRET}&issuer=Decaps&algorithm=SHA256&digits=6&period=30`

const RECOVERY_CODES = ['2WXYZ', '3WXYZ', '4WXYZ', '5WXYZ', '6WXYZ', '7WXYZ', '8WXYZ', '9WXYZ']
  .concat('MWMWM', 'WMWMW')
  .map((start) => `${start}-MWMWM`)

async function openClosedAdmin(page: Page, isSetUp: boolean) {
  await openAsAdmin(page, '/app/settings')
  const json = { isSetUp, isOpen: false, recoveryCodesLeft: isSetUp ? 10 : 0 }
  await page.route(
    ({ pathname }) => pathname === SECOND_CHECK,
    (route) => route.fulfill({ json }),
  )
  await page.goto(BOARD)
  await expect(page.getByRole('heading', { name: 'Deuxième vérification' })).toBeVisible()
}

const openStart = (page: Page) => openClosedAdmin(page, false)

async function openCode(page: Page) {
  await openClosedAdmin(page, true)
  await expect(page.getByLabel('Code de ton appli')).toBeVisible()
}

async function openRecovery(page: Page) {
  await openCode(page)
  await page.getByRole('button', { name: 'Utiliser un code de secours' }).click()
  await expect(page.getByLabel('Code de secours')).toBeFocused()
}

async function openWrongCode(page: Page) {
  await openCode(page)
  await page.route('**/api/admin/second-check/proofs', (route) =>
    route.fulfill({ status: 429, json: { code: 'tooManyWrongCodes' } }),
  )
  await page.getByLabel('Code de ton appli').fill('123456')
  await expect(page.getByRole('alert')).toBeVisible()
}

export async function openKey(page: Page) {
  await openStart(page)
  await page.route('**/api/admin/second-check/key', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ json: { secret: SECRET, address: KEY_ADDRESS } })
      : route.fulfill({ json: { codes: RECOVERY_CODES } }),
  )
  await page.getByRole('button', { name: 'Commencer' }).click()
  await expect(page.getByRole('img', { name: 'QR code de la clé' })).toBeVisible()
}

export async function openRecoveryCodes(page: Page) {
  await openKey(page)
  await page.getByLabel('Code de ton appli').fill('123456')
  await expect(page.getByRole('list', { name: 'Codes de secours' })).toBeVisible()
}

export const SECOND_CHECK_SCREENS = [
  { address: BOARD, name: 'the first setup of the second check', open: openStart },
  { address: BOARD, name: 'the new key of the second check', open: openKey },
  { address: BOARD, name: 'the recovery codes', open: openRecoveryCodes },
  { address: BOARD, name: 'the code asked before the admin', open: openCode },
  { address: BOARD, name: 'the recovery code asked before the admin', open: openRecovery },
  { address: BOARD, name: 'too many wrong codes', open: openWrongCode },
]
