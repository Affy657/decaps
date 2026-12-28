import { expect, test, type Page } from '@playwright/test'
import { startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { EXTREME_ADMIN_SCREENS } from './adminExtremes'
import { EXTREME_SCREENS } from './extremes'
import { SCREENS } from './screens'

const findCutTexts = (page: Page) =>
  page.evaluate(() => {
    const scrollsSideways = (element: Element | null): boolean =>
      element !== null &&
      (['auto', 'scroll'].includes(getComputedStyle(element).overflowX) ||
        scrollsSideways(element.parentElement))
    const isOnlyReadAloud = (element: Element | null): boolean =>
      element !== null &&
      (getComputedStyle(element).clipPath === 'inset(50%)' ||
        isOnlyReadAloud(element.parentElement))
    return [...document.querySelectorAll('body *')]
      .flatMap((element) => Array.from(element.childNodes))
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .filter(({ parentElement }) => parentElement?.checkVisibility({ visibilityProperty: true }))
      .filter(({ parentElement }) => !scrollsSideways(parentElement))
      .filter(({ parentElement }) => !isOnlyReadAloud(parentElement))
      .filter((text) => {
        const range = document.createRange()
        range.selectNodeContents(text)
        const { left, right, width, height } = range.getBoundingClientRect()
        const isPainted = width > 1 && height > 1
        return isPainted && (left < -1 || right > document.documentElement.clientWidth + 1)
      })
      .map(({ textContent }) => textContent)
  })

const widthOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

test('the search finds the texts cut by the edge, not those of a row that scrolls', async ({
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
    </body>`)
  expect(await findCutTexts(page)).toEqual(['cut on the right', 'cut on the left'])
})

const checkThatItFits = (name: string, open: (page: Page) => Promise<void>) => {
  test(`${name} fits the phone`, async ({ page, viewport }) => {
    await startSigningIn(page)
    await open(page)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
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
