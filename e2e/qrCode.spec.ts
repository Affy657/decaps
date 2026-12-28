import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { openAsMember } from './account'
import { requireFromWeb } from './barcode'
import { KEY_ADDRESS, openKey } from './secondCheck'

type Reader = {
  prepareZXingModule: (options: { overrides: { wasmBinary: Buffer } }) => void
  readBarcodes: (picture: Uint8Array, options: { formats: string[] }) => Promise<{ text: string }[]>
}

const INVITATION_REQUEST = /\/api\/me\/invitation$/
const INVITATION = 'an-invented-code-as-long-as-a-real-one'

async function readFrom(code: Locator): Promise<string[]> {
  const { prepareZXingModule, readBarcodes }: Reader = requireFromWeb('zxing-wasm/reader')
  const wasmBinary = readFileSync(requireFromWeb.resolve('zxing-wasm/reader/zxing_reader.wasm'))
  prepareZXingModule({ overrides: { wasmBinary } })
  const found = await readBarcodes(await code.screenshot(), { formats: ['QRCode'] })
  return found.map(({ text }) => text)
}

async function openSharing(page: Page) {
  await openAsMember(page, '/app/profile')
  await page.route(INVITATION_REQUEST, (route) => route.fulfill({ json: { code: INVITATION } }))
  await page.getByRole('button', { name: 'Partager mon profil' }).click()
  return page.getByRole('dialog')
}

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('says that the link is copied without a scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 600 })
  await page.addInitScript(() => {
    navigator.share = async () => undefined
    navigator.clipboard.writeText = async () => undefined
  })
  const sheet = await openSharing(page)
  await sheet.getByRole('button', { name: 'Copier le lien' }).click()
  await expect(sheet.getByText('Lien copié')).toBeInViewport({ ratio: 1 })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('a camera reads both QR codes of the sharing', async ({ page, baseURL }) => {
      const sheet = await openSharing(page)
      const profile = sheet.getByRole('img', { name: 'QR code de ton profil' })
      await expect.poll(async () => readFrom(profile)).toEqual([`${baseURL}/Adrien`])

      await sheet.getByRole('button', { name: 'Inviter un ami' }).click()
      const invitation = sheet.getByRole('img', { name: 'QR code de ton invitation' })
      await expect
        .poll(async () => readFrom(invitation))
        .toEqual([`${baseURL}/Adrien?invitation=${INVITATION}`])
    })

    test('a camera reads the QR code of the second check', async ({ page }) => {
      await openKey(page)
      const key = page.getByRole('img', { name: 'QR code de la clé' })
      await expect.poll(async () => readFrom(key)).toEqual([KEY_ADDRESS])
    })
  })
}
