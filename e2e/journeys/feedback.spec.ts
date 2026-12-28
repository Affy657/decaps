import { expect } from '@playwright/test'
import { test } from './journey'
import { ADMIN_STATE, MEMBER_STATE, newName } from './member'

test.use({ storageState: MEMBER_STATE })

test('a member proposes an idea, and the admin reads it then handles it', async ({
  page,
  browser,
}) => {
  const idea = newName('Trier par marque ')
  const { username: author } = await (await page.request.get('/api/me')).json()
  await page.goto('/app/settings')
  await page.getByRole('link', { name: /^Envoyer un retour/ }).click()
  await page.getByLabel('Ton message').fill(`${idea}\nEt par style.`)
  await page.getByRole('button', { name: 'Envoyer', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Merci !' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('heading', { name: 'Réglages' })).toBeVisible()

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  const received = admin.getByRole('link', { name: new RegExp(idea) })
  await admin.goto('/app/admin/queues/feedback')
  await received.click()
  await expect(admin.getByRole('heading', { name: author })).toBeVisible()
  await expect(admin.getByText('Et par style.')).toBeVisible()
  await admin.getByRole('button', { name: 'Marquer comme traité' }).click()
  await expect(admin.getByRole('heading', { name: 'Retours des membres', level: 1 })).toBeVisible()
  await expect(received).toBeHidden()
  await office.close()
})
