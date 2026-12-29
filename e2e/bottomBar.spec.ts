import { expect, test, type Locator } from '@playwright/test'
import { answerMember, openAsMember } from './account'
import { EXTREME_SCREENS } from './extremes'
import { watchNextMove } from './moves'

const topOf = (part: Locator) => part.evaluate((element) => element.getBoundingClientRect().top)

for (const { address, first } of [
  { address: '/app/friends', first: 'Trouver un ami' },
  { address: '/app/profile', first: 'Partager mon profil' },
]) {
  test(`the top of ${address} is as close to its edge as the bottom bar`, async ({ page }) => {
    await openAsMember(page, address)
    const button = page.getByRole('button', { name: first })
    await expect(button).toBeVisible()
    const bar = page.getByRole('navigation', { name: 'Navigation' })
    const room = (await topOf(bar.getByRole('link').first())) - (await topOf(bar))
    expect(await topOf(button)).toBeCloseTo(room, 0)
  })
}

test('the star of the highest levels stays whole at the top of the profile', async ({ page }) => {
  const profile = EXTREME_SCREENS.find(({ address }) => address === '/app/profile')
  await profile?.open(page, profile.address)
  const badge = page.getByRole('link', { name: 'Modifier mon profil' })
  await expect(badge).toBeVisible()
  const highest = await badge.evaluate((link) =>
    Math.min(...[...link.querySelectorAll('path')].map((part) => part.getBoundingClientRect().top)),
  )
  expect(highest).toBeGreaterThanOrEqual(0)
})

test('the bottom bar shows the new page at once, without moving', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await answerMember(page)
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  const move = watchNextMove(page, 'bottom-bar')
  await page.getByRole('link', { name: 'Profil' }).click()
  expect(await move).toEqual({ isShown: true, movingParts: [] })
})
