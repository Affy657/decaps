import { expect } from '@playwright/test'
import { test } from './journey'
import { recordScan, signUp } from './member'

const BARCODE = '2000000000053'
const BEER = 'La Factice Blanche'

test('a member follows a friend, then sees them in the leaderboard, the activity and on a beer', async ({
  page,
  browser,
}) => {
  const home = await browser.newContext()
  const friendPage = await home.newPage()
  const friend = await signUp(friendPage, 'Lucas')
  await recordScan(friendPage.request, BARCODE)
  await home.close()

  await signUp(page, 'Manon')
  await page.goto('/app/friends')
  await page.getByRole('link', { name: 'Chercher' }).click()
  await page.getByRole('searchbox').fill(friend)
  await page.getByRole('button', { name: `Suivre ${friend}`, exact: true }).click()
  await expect(page.getByRole('button', { name: `Ne plus suivre ${friend}` })).toBeVisible()

  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('link', { name: `${friend}, 1 bière` })).toBeVisible()
  await page.getByRole('link', { name: 'Actualité' }).click()
  await page.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
  await expect(page.getByRole('heading', { name: BEER })).toBeVisible()
  await expect(page.getByRole('link', { name: new RegExp(`^${friend},`) })).toBeVisible()
})
