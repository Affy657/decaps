import { expect, test, type Page } from '@playwright/test'
import { startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { findWeakTexts, showWholePage } from './contrast'
import { findCutTexts, widthOf } from './fit'

const BOARD = '/app/admin/reviews'
const SCREENS = ADMIN_SCREENS.filter((address) => address.startsWith('/app/admin/'))
const COMPUTERS = [
  { width: 1024, height: 768 },
  { width: 1920, height: 1080 },
]

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

const menuOf = (page: Page) => page.getByRole('navigation', { name: 'Admin' })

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
  await expect(page.getByRole('link', { name: 'Corriger une fiche' })).toBeVisible()
})
