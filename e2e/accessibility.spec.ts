import { expect, test, type Page } from '@playwright/test'
import { findAxeFaults, findControlsWithoutFocusRing, findCoveredStops } from './accessibility'
import { openAsMember, openFormats, startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { EXTREME_SCREENS } from './extremes'
import { SCREENS } from './screens'

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

test('the search finds the controls that do not show the focus', async ({ page }) => {
  await page.setContent(`
    <style>
      :focus-visible { outline: none; box-shadow: 0 0 0 3px black }
      .raised { box-shadow: 0 3px 0 black }
      label:has(:focus-visible) { box-shadow: 0 0 0 3px black }
    </style>
    <button>shown</button>
    <button class="raised" style="box-shadow: 0 3px 0 black">hidden</button>
    <label><input type="checkbox" style="box-shadow: none">shown around</label>
    <button disabled style="box-shadow: none">out of reach</button>`)
  expect(await findControlsWithoutFocusRing(page)).toEqual(['hidden'])
})

const checkScreen = (name: string, open: (page: Page) => Promise<void>) => {
  test(`${name} answers to a screen reader and to a keyboard`, async ({ page }) => {
    await startSigningIn(page)
    await open(page)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect.soft(await findAxeFaults(page)).toEqual([])
    expect.soft(await findControlsWithoutFocusRing(page)).toEqual([])
  })
}

for (const { address, name, open } of SCREENS) {
  checkScreen(name, (page) => open(page, address))
}

for (const address of ADMIN_SCREENS) {
  checkScreen(`${address} for the admin`, (page) => openAsAdmin(page, address))
}

const LONG_SCREENS = [
  { address: '/app/collection', open: openAsMember },
  { address: '/app/collection?layout=list&order=name', open: openAsMember },
  { address: '/app/collection/sornette', open: openAsMember },
  { address: '/app/friends', open: openAsMember },
  { address: '/app/profile', open: openAsMember },
  { address: '/app/profile/favorites', open: openAsMember },
  { address: '/app/profile/favorites?layout=list', open: openAsMember },
  {
    address: '/app/collection/sornette/formats/bottle25',
    open: (page: Page, address: string) => openFormats(page, address, 'Bouteilles'),
  },
]
const TWENTY_DRINKS = EXTREME_SCREENS.filter(({ name }) => name === 'twenty strong beers')
const STOPS = 40

for (const { address, open } of [...LONG_SCREENS, ...TWENTY_DRINKS]) {
  test(`nothing covers what the keyboard reaches on ${address}`, async ({ page }) => {
    await open(page, address)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect.soft(await findCoveredStops(page, 'Tab', STOPS), 'on the way down').toEqual([])
    expect.soft(await findCoveredStops(page, 'Shift+Tab', STOPS), 'on the way up').toEqual([])
  })
}
