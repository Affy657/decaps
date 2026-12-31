import { expect, type Page } from '@playwright/test'
import { test } from './journey'
import { press, signUp } from './member'

const SITE_OF_THE_PASSKEYS = 'http://localhost:5183'

test.use({ baseURL: SITE_OF_THE_PASSKEYS })

async function giveFingerprintReader(page: Page) {
  const devTools = await page.context().newCDPSession(page)
  await devTools.send('WebAuthn.enable')
  await devTools.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  })
}

async function openDevices(page: Page) {
  await page.goto('/app/settings/devices')
  return page.getByRole('list', { name: 'Passkeys' }).getByRole('listitem')
}

async function signOut(page: Page) {
  await page.goto('/app/settings')
  await press(page, 'Se déconnecter')
}

test('a member creates the passkey that the app offers, signs in with it, then deletes it', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Playwright imitates a fingerprint reader on Chromium only')
  await giveFingerprintReader(page)
  await signUp(page, 'Ines')
  await page.goto('/privacy')
  await page.evaluate(() => localStorage.setItem('passkey-offer', 'due'))

  await page.goto('/app/collection')
  await press(page, 'Créer une passkey')
  await expect(page.getByRole('dialog', { name: 'C’est fait' })).toBeVisible()
  await press(page, 'OK')
  const passkeys = await openDevices(page)
  await expect(passkeys).toHaveCount(1)
  await expect(passkeys).toContainText('Sur cet appareil')
  await expect(passkeys).toContainText('Jamais utilisée')

  await signOut(page)
  await press(page, 'Utiliser ma passkey')
  await expect(page).toHaveURL('/app/collection')
  await expect(await openDevices(page)).toContainText('Dernière connexion : aujourd’hui')

  await page.getByRole('button', { name: /^Supprimer / }).click()
  await press(page, 'Supprimer')
  await expect(page.getByText('Tu n’en as pas encore.')).toBeVisible()
  await signOut(page)
  await page.getByRole('link', { name: 'J’ai déjà un compte' }).click()
  await expect(page.getByRole('button', { name: 'J’ai déjà une passkey' })).toBeVisible()
})
