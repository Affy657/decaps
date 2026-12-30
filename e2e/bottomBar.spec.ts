import { expect, test, type Locator } from '@playwright/test'
import { answerMember, openAsMember } from './account'
import { openAsAdmin } from './admin'
import { EXTREME_SCREENS } from './extremes'
import { watchNextMove } from './moves'

const WHITE = 'rgb(255, 255, 255)'
const BROWN = 'rgb(58, 26, 12)'

const topOf = (part: Locator) => part.evaluate((element) => element.getBoundingClientRect().top)

for (const { address, first } of [
  { address: '/app/activity', first: 'Trouver un ami' },
  { address: '/app/profile', first: 'Partager mon profil' },
  { address: '/app/settings', first: 'Retour' },
  { address: '/app/collection/sornette', first: 'Retour' },
  { address: '/app/members/Lucas', first: 'Retour' },
]) {
  test(`the buttons of ${address} leave no room above them`, async ({ page }) => {
    await openAsMember(page, address)
    const button = page.getByRole('button', { name: first }).first()
    await expect(button).toBeVisible()
    expect(await topOf(button)).toBeCloseTo(0, 0)
  })
}

for (const address of ['/app/series', '/app/activity', '/app/profile']) {
  test(`the count on the bell of ${address} stays whole`, async ({ page }) => {
    await openAsMember(page, address)
    const bell = page.getByRole('button', { name: /^Notifications/ })
    await expect(bell).toBeVisible()
    const highest = await bell.evaluate((button) =>
      Math.min(
        ...[...(button.parentElement?.querySelectorAll('path') ?? [])].map(
          (part) => part.getBoundingClientRect().top,
        ),
      ),
    )
    expect(highest).toBeGreaterThan(-0.5)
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

test('the admin tries the brown bar on the whole app, until they switch it off', async ({
  page,
}) => {
  const colorOfBar = () =>
    page
      .getByRole('navigation', { name: 'Navigation' })
      .evaluate((bar) => getComputedStyle(bar).backgroundColor)
  const flip = async () => {
    await page.getByRole('button', { name: 'Tester un cas' }).click()
    await page.getByRole('switch', { name: 'Barre du bas brune' }).click()
    await page.getByRole('button', { name: 'Fermer' }).click()
  }
  await openAsAdmin(page, '/app/profile')
  expect(await colorOfBar()).toBe(WHITE)
  await flip()
  await expect.poll(colorOfBar).toBe(BROWN)
  await page.goto('/app/friends')
  await expect.poll(colorOfBar).toBe(BROWN)
  await flip()
  await expect.poll(colorOfBar).toBe(WHITE)
})
