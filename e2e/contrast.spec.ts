import { expect, test } from '@playwright/test'
import {
  openAsMember,
  openAsVisitor,
  openWithoutNetwork,
  openWithoutServer,
  startSigningIn,
} from './account'
import { ADMIN_SCREENS, openAsAdmin } from './admin'
import { backgroundOf, contrastBetween, findWeakTexts, showWholePage } from './contrast'

const SCREENS = [
  ...[
    '/',
    '/privacy',
    '/legal',
    '/app/sign-in',
    '/app/sign-in/code',
    '/app/new-profile',
    '/lucas',
    '/nowhere/else',
  ].map((address) => ({ address, name: address, open: openAsVisitor })),
  ...[
    '/app/collection',
    '/app/collection?layout=list&order=name',
    '/app/collection/sornette',
    '/app/collection/beer-of-a-friend',
    '/app/friends',
    '/app/profile',
    '/app/profile/edit',
    '/app/profile/favorites',
    '/app/members/Lucas',
    '/app/members/Lucas/collection',
    '/app/members/Lucas/comparison',
    '/app/settings',
    '/app/feedback',
    '/app/scan',
  ].map((address) => ({ address, name: address, open: openAsMember })),
  { address: '/app/collection', name: 'no answer', open: openWithoutServer },
  { address: '/app/collection', name: 'no network', open: openWithoutNetwork },
]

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

test('the measure reads a faded group as it is painted', async ({ page }) => {
  await page.setContent(`
    <body style="font-size: 32px; background: white">
      <p style="opacity: 0.5; color: black; background: rgb(100 100 100)">faded</p>
    </body>`)
  const [faded] = await findWeakTexts(page)
  expect(faded?.contrast).toBeCloseTo(1.86, 1)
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
      await page.getByRole('button', { name: 'Affichage et tri' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await findWeakTexts(page, 'dialog[open]')).toEqual([])
    })

    test('the icon of the current page stands out in the bottom bar', async ({ page }) => {
      await openAsMember(page, '/app/collection')
      const bar = page.getByRole('navigation')
      const markOf = (name: string) =>
        backgroundOf(bar.getByRole('link', { name }).locator(':has(> svg)'))
      const barColor = await backgroundOf(bar)
      expect(contrastBetween(await markOf('Collection'), barColor)).toBeGreaterThanOrEqual(3)
      expect(contrastBetween(await markOf('Amis'), barColor)).toBe(1)
    })

    for (const address of ADMIN_SCREENS) {
      test(`every text of ${address} stands out for the admin`, async ({ page }) => {
        await openAsAdmin(page, address)
        await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible()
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
        expect(await findWeakTexts(page)).toEqual([])
      })
    }
  })
}
