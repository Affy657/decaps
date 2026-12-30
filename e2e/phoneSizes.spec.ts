import { expect, test, type Page } from '@playwright/test'
import { startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { EXTREME_ADMIN_SCREENS } from './adminExtremes'
import { EXTREME_SCREENS } from './extremes'
import { crashOf, findCutTexts, widthOf } from './fit'
import { SCREENS } from './screens'

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

test('the search finds the texts cut by the edge, not those of a row that scrolls or of a map', async ({
  page,
}) => {
  await page.setContent(`
    <meta name="viewport" content="width=device-width">
    <body style="margin: 0; overflow-x: clip; white-space: nowrap">
      <p>inside</p>
      <p style="margin-left: 95vw">cut on the right</p>
      <p style="margin-left: -2rem">cut on the left</p>
      <p style="margin-left: 95vw; visibility: hidden">hidden</p>
      <p style="margin-left: 95vw; clip-path: inset(50%)">only read aloud</p>
      <div style="overflow-x: auto"><p style="margin-left: 95vw">in a row that scrolls</p></div>
      <div style="overflow: clip; touch-action: none"><p style="margin-left: 95vw">on a map</p></div>
    </body>`)
  expect(await findCutTexts(page)).toEqual(['cut on the right', 'cut on the left'])
})

const checkThatItFits = (name: string, open: (page: Page) => Promise<void>) => {
  test(`${name} fits the phone`, async ({ page, viewport }) => {
    await startSigningIn(page)
    await open(page)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(crashOf(page)).toHaveCount(0)
    expect(await widthOf(page)).toBe(viewport?.width)
    await expect.poll(() => findCutTexts(page)).toEqual([])
  })
}

for (const { address, name, open } of SCREENS) {
  checkThatItFits(name, (page) => open(page, address))
}

for (const address of ADMIN_SCREENS) {
  checkThatItFits(`${address} for the admin`, (page) => openAsAdmin(page, address))
}

for (const { address, name, open } of [...EXTREME_SCREENS, ...EXTREME_ADMIN_SCREENS]) {
  checkThatItFits(`${name} at its extremes`, (page) => open(page, address))
}
