import { expect } from '@playwright/test'
import { test } from './journey'
import { recordScan, signUp } from './member'

const BARCODE = '2000000000053'
const OTHER_BARCODE = '2000000000015'
const BEER = 'La Factice Blanche'

test('a member follows a friend, sees them in the leaderboard, the activity and on a beer, raises a glass with them, then looks at their collection and compares it', async ({
  page,
  browser,
}) => {
  const home = await browser.newContext()
  const friendPage = await home.newPage()
  const friend = await signUp(friendPage, 'Lucas')
  await recordScan(friendPage.request, BARCODE)

  const member = await signUp(page, 'Manon')
  await page.goto('/app/friends')
  await page.getByRole('link', { name: 'Chercher' }).click()
  await page.getByRole('searchbox').fill(friend)
  await page.getByRole('button', { name: `Suivre ${friend}`, exact: true }).click()
  await expect(page.getByRole('button', { name: `Ne plus suivre ${friend}` })).toBeVisible()

  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('link', { name: `${friend}, 1 bière` })).toBeVisible()
  await page.getByRole('link', { name: 'Actualité' }).click()
  const cheer = page.getByRole('button', { name: `Trinquer avec ${friend}, ${BEER}` })
  await cheer.click()
  await expect(cheer).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Toi', { exact: true })).toBeVisible()
  await friendPage.goto('/app/collection')
  await friendPage.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
  await expect(friendPage.getByText(`${member} a trinqué à ta découverte`)).toBeVisible()
  await home.close()

  await page.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
  await expect(page.getByRole('heading', { name: BEER })).toBeVisible()
  await expect(page.getByRole('link', { name: new RegExp(`^${friend},`) })).toBeVisible()

  await recordScan(page.request, BARCODE)
  await recordScan(page.request, OTHER_BARCODE)
  await page.goto(`/app/members/${friend}`)
  await page.getByRole('link', { name: 'Tout voir : 1 bière' }).click()
  await expect(
    page.getByRole('heading', { name: new RegExp(`^Collection .*${friend}$`) }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: new RegExp(`^${BEER},`) })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('row', { name: '2 Bières 1' })).toBeVisible()
  await expect(page.getByText('Pas encore assez de notes en commun')).toBeVisible()
  const inCommon = page.getByRole('region', { name: 'En commun' })
  await expect(inCommon.getByRole('link', { name: new RegExp(`^${BEER},`) })).toBeVisible()
  await page.getByRole('link', { name: '1 bière en commun' }).click()
  await expect(page.getByRole('heading', { name: '1 bière en commun' })).toBeVisible()
})
