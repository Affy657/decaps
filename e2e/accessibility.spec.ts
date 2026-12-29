import { expect, test, type Page } from '@playwright/test'
import { findAxeFaults, findControlsWithoutFocusRing, findCoveredStops } from './accessibility'
import { openAsMember, openFormats, startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { EXTREME_SCREENS } from './extremes'
import { findCutTexts, widthOf } from './fit'
import { openWithoutFormat } from './scan'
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

test('the text follows the size chosen on an Android phone', async ({ page }) => {
  const phone = await page.context().newCDPSession(page)
  await phone.send('Emulation.setEmulatedOSTextScale', { scale: 1.5 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveCSS('font-size', '24px')
})

const TEXT_TWICE_AS_LARGE = 'html { font-size: 200% }'

const checkEnlargedText = async (page: Page) => {
  await page.addStyleTag({ content: TEXT_TWICE_AS_LARGE })
  expect.soft(await widthOf(page)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0)
  expect.soft(await findCutTexts(page)).toEqual([])
}

const checkScreen = (name: string, open: (page: Page) => Promise<void>) => {
  test(`${name} answers to a screen reader, to a keyboard and to enlarged text`, async ({
    page,
  }) => {
    await startSigningIn(page)
    await open(page)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect.soft(await findAxeFaults(page)).toEqual([])
    expect.soft(await findControlsWithoutFocusRing(page)).toEqual([])
    await checkEnlargedText(page)
  })
}

for (const { address, name, open } of SCREENS) {
  checkScreen(name, (page) => open(page, address))
}

for (const address of ADMIN_SCREENS) {
  checkScreen(`${address} for the admin`, (page) => openAsAdmin(page, address))
}

for (const { address, name, open } of EXTREME_SCREENS) {
  test(`the extremes of ${name} answer to enlarged text`, async ({ page }) => {
    await open(page, address)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await checkEnlargedText(page)
  })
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
    open: (page: Page, address: string) => openFormats(page, address, 'Bouteille'),
  },
]
const SMALLEST_PHONE = { width: 320, height: 568 }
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

test('nothing covers what the keyboard reaches on a scanned beer', async ({ page }) => {
  await page.setViewportSize(SMALLEST_PHONE)
  await openWithoutFormat(page)
  expect(await findCoveredStops(page, 'Tab', STOPS)).toEqual([])
})
