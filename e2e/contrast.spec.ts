import { expect, test } from '@playwright/test'
import { findWeakTexts, showWholePage } from './contrast'

const SCREENS = [
  '/',
  '/collection',
  '/collection?layout=list&order=name',
  '/collection/sornette',
  '/friends',
  '/nowhere',
]

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('the measure finds a text too close to its background', async ({ page }) => {
  await page.setContent(`
    <body style="font-size: 16px; background: white">
      <p style="color: black">strong</p>
      <p style="color: #999">weak</p>
      <p style="color: #777; font-size: 32px">large</p>
      <p style="color: black; opacity: 0.3">faded</p>
      <p style="color: white">white on white</p>
      <p style="color: white; width: fit-content; background: linear-gradient(to right, black, #ccc)">on a gradient</p>
    </body>`)
  const weakTexts = await findWeakTexts(page)
  expect(weakTexts.map(({ text }) => text)).toEqual([
    'weak',
    'faded',
    'white on white',
    'on a gradient',
  ])
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('every text of the components stands out from its background', async ({ page }) => {
      await page.goto('/design')
      await page.waitForLoadState('networkidle')
      expect(await findWeakTexts(page)).toEqual([])
    })

    for (const screen of SCREENS) {
      test(`every text of ${screen} stands out from its background`, async ({ page }) => {
        await page.goto(screen)
        await expect(page.getByRole('heading').first()).toBeVisible()
        await page.waitForLoadState('networkidle')
        await showWholePage(page)
        expect(await findWeakTexts(page)).toEqual([])
      })
    }
  })
}
