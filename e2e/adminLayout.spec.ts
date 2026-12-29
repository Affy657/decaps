import { expect, test, type Locator, type Page } from '@playwright/test'
import { startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { findWeakTexts, showWholePage } from './contrast'
import { findCutTexts, widthOf } from './fit'
import { watchNextMove } from './moves'
import { SECOND_CHECK_SCREENS } from './secondCheck'

const BOARD = '/app/admin/reviews'
const SCREENS = ADMIN_SCREENS.filter((address) => address.startsWith('/app/admin/'))
const COMPUTERS = [
  { width: 1024, height: 768 },
  { width: 1920, height: 1080 },
]

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

const menuOf = (page: Page) => page.getByRole('navigation', { name: 'Admin' })

async function boxOf(shown: Locator) {
  const box = await shown.boundingBox()
  if (box === null) throw new Error('Not on the screen')
  return box
}

for (const viewport of COMPUTERS) {
  test.describe(`on a computer ${viewport.width} wide`, () => {
    test.use({ viewport, isMobile: false, hasTouch: false, deviceScaleFactor: 1 })

    test('every admin screen fits, next to the menu', async ({ page }) => {
      test.slow()
      await startSigningIn(page)
      for (const address of SCREENS) {
        await test.step(address, async () => {
          await openAsAdmin(page, address)
          await expect(menuOf(page)).toBeVisible()
          await page.waitForLoadState('networkidle')
          expect(await widthOf(page)).toBe(viewport.width)
          expect(await findCutTexts(page)).toEqual([])
        })
      }
      expect(await menuOf(page).evaluate((menu) => menu.scrollWidth <= menu.clientWidth)).toBe(true)
    })

    for (const { name, open } of SECOND_CHECK_SCREENS) {
      test(`${name} fits, without the menu`, async ({ page }) => {
        await open(page)
        await expect(menuOf(page)).toBeHidden()
        expect(await widthOf(page)).toBe(viewport.width)
        expect(await findCutTexts(page)).toEqual([])
      })
    }

    test('a page keeps the photo beside the form', async ({ page }) => {
      await startSigningIn(page)
      await openAsAdmin(page, '/app/admin/beers/la-factice')
      const facts = await boxOf(page.getByRole('heading', { name: 'La Factice' }))
      const form = await boxOf(page.getByLabel('Marque'))
      expect(facts.x + facts.width).toBeLessThan(form.x)
    })

    test('the board uses two columns', async ({ page }) => {
      await startSigningIn(page)
      await openAsAdmin(page, BOARD)
      const first = await boxOf(page.getByRole('region', { name: 'Profils signalés' }))
      const second = await boxOf(page.getByRole('region', { name: 'Bières à compléter' }))
      expect(first.x + first.width).toBeLessThanOrEqual(second.x)
      await expect(
        page.getByRole('main').getByRole('link', { name: 'Bières', exact: true }),
      ).toBeHidden()
    })
  })
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`on a computer in the ${colorScheme} theme`, () => {
    test.use({
      colorScheme,
      viewport: { width: 1440, height: 900 },
      isMobile: false,
      hasTouch: false,
    })

    test('every text of the board and of its menu stands out', async ({ page }) => {
      await startSigningIn(page)
      await openAsAdmin(page, BOARD)
      await expect(menuOf(page).getByText('240')).toBeVisible()
      await showWholePage(page)
      expect(await findWeakTexts(page)).toEqual([])
    })
  })
}

test('the phone keeps the whole width for the screen', async ({ page }) => {
  await startSigningIn(page)
  await openAsAdmin(page, BOARD)
  await expect(menuOf(page)).toBeHidden()
  await expect(page.getByRole('link', { name: 'Bières', exact: true })).toBeVisible()
})

test.describe('with animations, on a computer', () => {
  test.use({
    contextOptions: { reducedMotion: 'no-preference' },
    viewport: { width: 1440, height: 900 },
    isMobile: false,
    hasTouch: false,
  })

  test('the menu stands still while the page moves', async ({ page }) => {
    await openAsAdmin(page, BOARD)
    const move = watchNextMove(page, 'admin-menu')
    await menuOf(page).getByRole('link', { name: 'Brasseries', exact: true }).click()
    expect(await move).toEqual({ isShown: true, movingParts: [] })
  })
})

test('the blue flask hides nothing at the end of the page "Claude"', async ({ page }) => {
  await openAsAdmin(page, '/app/admin/assistant')
  const last = page.getByRole('button', { name: 'Retirer' }).last()
  await expect(last).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const flask = await boxOf(page.getByRole('button', { name: 'Tester un cas' }))
  await expect
    .poll(async () => {
      const { y, height } = await boxOf(last)
      return y + height
    })
    .toBeLessThan(flask.y)
})
