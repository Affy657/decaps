import { expect, test, type Page } from '@playwright/test'
import { startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { gained, progress, addScanned } from './scan'
import { SCREENS } from './screens'

const findUnderlinedActions = (page: Page) =>
  page
    .locator('button, a:not(p a)')
    .evaluateAll((actions) =>
      actions
        .filter((action) =>
          [action, ...action.querySelectorAll('*')].some((element) =>
            getComputedStyle(element).textDecorationLine.includes('underline'),
          ),
        )
        .map(({ textContent }) => textContent),
    )

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('the search finds underlined actions, not the links of a sentence', async ({ page }) => {
  await page.setContent(`
    <button style="text-decoration: underline">button</button>
    <button><span style="text-decoration: underline">inside a button</span></button>
    <a href="/">link</a>
    <a href="/" style="text-decoration: none">plain link</a>
    <p>Read <a href="/">the rules</a> first.</p>`)
  expect(await findUnderlinedActions(page)).toEqual(['button', 'inside a button', 'link'])
})

test('no component is an underlined text', async ({ page }) => {
  await page.goto('/design')
  await expect(page.getByRole('heading').first()).toBeVisible()
  expect(await findUnderlinedActions(page)).toEqual([])
})

test('no action after a scan is an underlined text', async ({ page }) => {
  await addScanned(page, { ...gained, outcome: 'newBeer', beerCount: 19, progress })
  await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeVisible()
  expect(await findUnderlinedActions(page)).toEqual([])
})

for (const address of ADMIN_SCREENS) {
  test(`no action of ${address} is an underlined text for the admin`, async ({ page }) => {
    await openAsAdmin(page, address)
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(await findUnderlinedActions(page)).toEqual([])
  })
}

for (const { address, name, open } of SCREENS) {
  test(`no action of ${name} is an underlined text`, async ({ page }) => {
    await startSigningIn(page)
    await open(page, address)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(await findUnderlinedActions(page)).toEqual([])
  })
}
