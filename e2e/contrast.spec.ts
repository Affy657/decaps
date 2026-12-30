import { expect, test } from '@playwright/test'
import { SHEET_IN_FRONT } from './accessibility'
import { openAsMember, startSigningIn } from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { backgroundOf, contrastBetween, findWeakTexts, showWholePage } from './contrast'
import { SCREENS } from './screens'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('the measure finds a text too close to its background', async ({ page }) => {
  await page.setContent(`
    <body style="font-size: 16px; background: white">
      <p style="color: black">strong</p>
      <p style="color: #999">weak</p>
      <p style="color: #777; font-size: 32px">large</p>
      <p style="color: rgb(0 0 0 / 15%)">see-through</p>
      <p style="color: white">white on white</p>
      <p style="color: white; width: fit-content; background: linear-gradient(to right, black, #ccc)">on a gradient</p>
      <p style="width: 0; overflow: hidden; white-space: nowrap">cut away</p>
      <svg width="200" height="30"><text y="20">drawn</text></svg>
      <input value="typed" style="color: #ddd; background: white">
    </body>`)
  const weakTexts = await findWeakTexts(page)
  expect(weakTexts.map(({ text }) => text)).toEqual([
    'typed',
    'weak',
    'see-through',
    'white on white',
    'on a gradient',
    'drawn',
  ])
})

test('the measure skips a text of which the edge of a sheet leaves only the top', async ({
  page,
}) => {
  await page.setContent(`
    <body style="font-size: 16px; line-height: 24px; background: white">
      <div style="height: 30px; overflow: hidden">
        <p style="margin: 0; color: #999">shown</p>
        <p style="margin: 0">cut</p>
      </div>
    </body>`)
  expect((await findWeakTexts(page)).map(({ text }) => text)).toEqual(['shown'])
})

test('the measure reads a faded group as it is painted', async ({ page }) => {
  await page.setContent(`
    <body style="font-size: 32px; background: white">
      <p style="opacity: 0.5; color: black; background: rgb(100 100 100)">faded</p>
    </body>`)
  const [faded] = await findWeakTexts(page)
  expect(faded?.contrast).toBeCloseTo(1.86, 1)
})

test('the measure skips a text that is not shown over another one', async ({ page }) => {
  await page.setContent(`
    <body style="font-size: 16px; background: #74300f; color: white">
      <p style="position: absolute; opacity: 0"><span>invisible</span></p>
      <p style="position: absolute">visible</p>
    </body>`)
  expect(await findWeakTexts(page)).toEqual([])
})

const IN_FRONT = `${SHEET_IN_FRONT}, ul[aria-label="Suggestions"]`

const FIELD_WITH_A_MOVING_EDGE = `
  <input
    value="Factice"
    style="width: 200px; padding: 0 60px; border: 0; background: white; color: black"
  />
  <script>
    const field = document.querySelector('input')
    let shade = 0
    const paintEdge = () => {
      shade += 1
      const [red, green] = [shade % 40, Math.floor(shade / 40)]
      field.style.boxShadow = 'inset 50px 0 rgb(' + red + ' ' + green + ' 0)'
      requestAnimationFrame(paintEdge)
    }
    paintEdge()
  </script>
`

test('a short text of a field that starts after an icon is measured', async ({ page }) => {
  await page.setContent(
    '<input type="search" value="fac" style="width: 300px; padding: 0 16px 0 52px; border: 0; appearance: none; font: 16px sans-serif">',
  )
  expect(await findWeakTexts(page)).toEqual([])
})

test('the text of a field is measured without the edge of the field', async ({ page }) => {
  await page.setContent(FIELD_WITH_A_MOVING_EDGE)
  expect(await findWeakTexts(page)).toEqual([])
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('every text of the components stands out from its background', async ({ page }) => {
      await page.goto('/design')
      await page.waitForLoadState('networkidle')
      expect(await findWeakTexts(page)).toEqual([])
    })

    test('every text of an open sheet stands out from its background', async ({ page }) => {
      await openAsMember(page, '/app/collection')
      await page.getByRole('button', { name: 'Trier et filtrer' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await findWeakTexts(page, 'dialog[open]')).toEqual([])
    })

    test('the icon of the current page stands out in the bottom bar', async ({ page }) => {
      await openAsMember(page, '/app/collection')
      const bar = page.getByRole('navigation', { name: 'Navigation' })
      const markOf = (name: string) =>
        backgroundOf(bar.getByRole('link', { name }).locator(':has(> svg)'))
      const barColor = await backgroundOf(bar)
      expect(contrastBetween(await markOf('Collection'), barColor)).toBeGreaterThanOrEqual(3)
      expect(contrastBetween(await markOf('Amis'), barColor)).toBe(1)
    })

    for (const address of ADMIN_SCREENS) {
      test(`every text of ${address} stands out for the admin`, async ({ page }) => {
        await openAsAdmin(page, address)
        await page.waitForLoadState('networkidle')
        await showWholePage(page)
        expect(await findWeakTexts(page)).toEqual([])
      })
    }

    for (const { address, name, open } of SCREENS) {
      test(`every text of ${name} stands out from its background`, async ({ page }) => {
        await startSigningIn(page)
        await open(page, address)
        await expect(page).toHaveURL(address)
        await expect(page.getByRole('heading').first()).toBeVisible()
        await page.waitForLoadState('networkidle')
        await showWholePage(page)
        const isBehind = (await page.locator(IN_FRONT).count()) > 0
        expect(await findWeakTexts(page, isBehind ? IN_FRONT : 'body')).toEqual([])
      })
    }
  })
}
