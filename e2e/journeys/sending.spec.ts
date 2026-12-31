import { expect } from '@playwright/test'
import { test, uncapWhatIsNew } from './journey'
import { recordScan, signUp } from './member'

const BARCODE = '2000000000053'
const BEER = 'La Factice Blanche'

test('a member sends a beer to a friend, who wishes for it, finds it, and the answer comes back', async ({
  page,
  browser,
}) => {
  const sender = await signUp(page, 'Manon')
  await recordScan(page.request, BARCODE)

  const home = await browser.newContext()
  const friendPage = await home.newPage()
  await uncapWhatIsNew(friendPage)
  const friend = await signUp(friendPage, 'Lucas')
  const following = await friendPage.request.put(`/api/me/following/${sender}`)
  expect(following.ok()).toBe(true)

  await page.goto('/app/collection')
  await page.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
  await page.getByRole('button', { name: 'Envoyer à un ami' }).click()
  await page.getByRole('button', { name: friend }).click()
  await page.getByRole('button', { name: 'Gros coup de cœur' }).click()
  await page.getByRole('button', { name: 'Envoyer à 1 ami' }).click()
  await expect(page.getByText('Envoyée à 1 ami')).toBeVisible()
  await expect(page.getByRole('button', { name: `${friend} Envoyée` })).toBeDisabled()

  await friendPage.goto('/app/activity')
  await friendPage
    .getByRole('link', { name: new RegExp(`${sender} t’envoie une bière ${BEER}`) })
    .click()
  await expect(friendPage.getByText(`Envoyée par ${sender}`)).toBeVisible()
  await expect(friendPage.getByText('Gros coup de cœur')).toBeVisible()
  await friendPage.getByRole('button', { name: 'J’aimerais la goûter' }).click()
  await expect(friendPage.getByRole('button', { name: 'Dans ta liste d’envies' })).toBeVisible()
  await friendPage.goto('/app/series')
  await friendPage.getByRole('link', { name: 'Envies' }).click()
  await expect(friendPage.getByRole('link', { name: BEER })).toBeVisible()

  await recordScan(friendPage.request, BARCODE)
  await friendPage.goto('/app/wishes')
  await expect(friendPage.getByRole('heading', { name: 'Rien à chasser' })).toBeVisible()
  await friendPage.goto('/app/activity')
  await expect(friendPage.getByRole('heading', { name: 'Amis', level: 1 })).toBeVisible()
  await expect(friendPage.getByRole('link', { name: /t’envoie une bière/ })).toHaveCount(0)
  await home.close()

  await page.goto('/app/activity')
  await expect(
    page.getByRole('link', { name: new RegExp(`${friend} a goûté ta bière ${BEER}`) }),
  ).toBeVisible()
})
