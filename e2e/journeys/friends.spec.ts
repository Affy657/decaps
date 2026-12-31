import { expect } from '@playwright/test'
import { test } from './journey'
import { recordScan, signUp } from './member'

const BARCODE = '2000000000053'
const OTHER_BARCODE = '2000000000015'
const BEER = 'La Factice Blanche'

test('a member follows a friend, sees them in the leaderboard, the activity and on a beer, raises a glass with them, looks at their collection and compares it, then blocks and unblocks them', async ({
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
  await page.goto('/app/activity')
  const cheer = page.getByRole('button', { name: `Trinquer avec ${friend}, ${BEER}` })
  await cheer.click()
  await expect(cheer).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Toi', { exact: true })).toBeVisible()
  await friendPage.goto('/app/profile')
  await expect(friendPage.getByRole('button', { name: /Touche pour décapsuler$/ })).toBeVisible()
  await friendPage.keyboard.press('Escape')
  await expect(friendPage.getByRole('dialog')).toBeHidden()
  const seen = friendPage.waitForResponse(/\/me\/notifications\/seen$/)
  await friendPage.getByRole('button', { name: /^Notifications, \d/ }).click()
  await expect(friendPage.getByRole('link', { name: `${member} te suit` })).toBeVisible()
  await seen
  await friendPage.goto('/app/profile')
  await expect(friendPage.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible()
  await friendPage.goto('/app/collection')
  await friendPage.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
  await expect(friendPage.getByText(`${member} a trinqué à ta découverte`)).toBeVisible()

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
  await expect(page.getByRole('link', { name: '1 bière', exact: true })).toBeVisible()
  await expect(page.getByText('Pas encore assez de notes en commun')).toBeVisible()
  const inCommon = page.getByRole('region', { name: 'En commun' })
  await expect(inCommon.getByRole('link', { name: new RegExp(`^${BEER},`) })).toBeVisible()

  await page.goto(`/app/members/${friend}`)
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('button', { name: `Bloquer ${friend}` }).click()
  await page.getByRole('button', { name: 'Bloquer', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Classement entre amis', level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: new RegExp(`^${friend}`) })).toHaveCount(0)
  await page.goto(`/app/members/${friend}`)
  await expect(page.getByRole('heading', { name: 'Ce membre n’existe pas' })).toBeVisible()
  await friendPage.goto(`/app/members/${member}`)
  await expect(friendPage.getByRole('heading', { name: 'Ce membre n’existe pas' })).toBeVisible()
  await home.close()

  await page.goto('/app/settings')
  await page.getByRole('link', { name: 'Membres bloqués' }).click()
  await page.getByRole('button', { name: `Débloquer ${friend}` }).click()
  await expect(page.getByRole('heading', { name: 'Tu n’as bloqué personne' })).toBeVisible()
  await page.goto(`/app/members/${friend}`)
  await expect(page.getByRole('button', { name: `Suivre ${friend}` })).toBeVisible()
})
