import { expect } from '@playwright/test'
import { showToCamera } from '../camera'
import { test } from './journey'
import { ADMIN_STATE, newBarcode, newName, photographUnknownCode, press, signUp } from './member'

test('a member adds an energy drink, and the admin corrects its name', async ({
  page,
  browser,
}) => {
  const can = newName('Turbo Mouette ')
  const corrected = newName('Turbo Mouette Citron ')
  await showToCamera(page, newBarcode())
  await signUp(page, 'Canette')
  await photographUnknownCode(page)
  await press(page, 'Passer')
  await page.getByRole('button', { name: 'Boisson énergisante' }).click()
  await page.getByLabel('Nom de la canette').fill(can)
  await page.getByRole('radio', { name: '25 cl' }).check()
  await page.getByRole('button', { name: /^Ajouter à mes hors/ }).click()
  await page.getByRole('button', { name: 'J’ai vérifié, j’envoie' }).click()
  await expect(page.getByRole('heading', { name: 'Ceci n’est pas une bière' })).toBeVisible()
  await expect(page.getByRole('img', { name: new RegExp(can) })).toBeVisible()

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/queues/extras')
  await admin.getByRole('link', { name: new RegExp(`^${can}`) }).click()
  await admin.getByLabel('Nom de la canette').fill(corrected)
  await admin.getByLabel('Format').selectOption({ label: 'Canette fine 25 cl' })
  await admin.getByRole('button', { name: 'Valider la canette' }).click()
  await expect(admin.getByRole('heading', { name: 'Nouvelles canettes', level: 1 })).toBeVisible()
  await expect(admin.getByRole('link', { name: new RegExp(`^${corrected}`) })).toBeHidden()
  await office.close()

  await page.goto('/app/scan')
  await expect(page.getByRole('heading', { name: 'Toujours pas une bière' })).toBeVisible()
  await expect(page.getByRole('heading', { name: corrected })).toBeVisible()
  await expect(page.getByText('Boisson énergisante, 25 cl')).toBeVisible()
})
