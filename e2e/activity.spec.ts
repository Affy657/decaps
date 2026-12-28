import { expect, test, type Locator, type Page } from '@playwright/test'
import { openAsMember } from './account'

const LONG_NAME = 'La Très Véritable Bière du Canular '.repeat(4).trim()

const friendBeer = (beerName: string) => ({
  username: 'Lucas',
  badgeColor: 'green',
  tier: null,
  memberPhoto: null,
  beerId: beerName,
  beerName,
  beerColor: 'blonde',
  catalogPhoto: null,
  format: 'bottle33',
  rating: 4,
  discovered: true,
  addedAt: '2026-12-22T12:00:00Z',
  cheers: { yours: true, others: ['Capucine', 'Anne-Charlotte_Marie'] },
})

async function openActivity(page: Page, beerNames: readonly string[]) {
  await openAsMember(page, '/legal')
  await page.route(/\/api\/me\/feed$/, (route) =>
    route.fulfill({ json: beerNames.map(friendBeer) }),
  )
  await page.goto('/app/activity')
}

async function edgesOf(element: Locator) {
  const box = await element.boundingBox()
  if (box === null) throw new Error('A visible element expected')
  return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height }
}

async function edgesOfBeer(page: Page, name: string) {
  const beer = page.getByRole('listitem').filter({ has: page.getByRole('link', { name }) })
  return {
    photo: await edgesOf(beer.locator('svg').first()),
    name: await edgesOf(beer.getByText(name)),
    cheer: await edgesOf(page.getByRole('button', { name: `Trinquer avec Lucas, ${name}` })),
  }
}

for (const width of [320, 440]) {
  test.describe(`on a phone of ${width} px`, () => {
    test.use({ viewport: { width, height: 700 }, contextOptions: { reducedMotion: 'reduce' } })

    test('the only beer of a day has its words beside its photo', async ({ page }) => {
      await openActivity(page, ['Pipeau'])
      const { photo, name, cheer } = await edgesOfBeer(page, 'Pipeau')
      expect(name.left).toBeGreaterThan(photo.right)
      expect(cheer.left).toBeGreaterThan(photo.right)
      expect(cheer.top).toBeGreaterThanOrEqual(name.bottom)
      expect(cheer.bottom).toBeLessThan(photo.bottom)
    })

    test('the only beer of a day opens from its words and from its photo', async ({ page }) => {
      for (const target of ['words', 'photo']) {
        await openActivity(page, ['Pipeau'])
        if (target === 'words') await page.getByRole('link', { name: 'Pipeau' }).click()
        else {
          const { photo } = await edgesOfBeer(page, 'Pipeau')
          await page.mouse.click((photo.left + photo.right) / 2, (photo.top + photo.bottom) / 2)
        }
        await expect(page).toHaveURL(/\/app\/collection\/Pipeau$/)
      }
    })

    test('a long name keeps clear of the button and of the edge', async ({ page }) => {
      await openActivity(page, [LONG_NAME])
      const { name, cheer } = await edgesOfBeer(page, LONG_NAME)
      expect(cheer.top).toBeGreaterThanOrEqual(name.bottom)
      expect(name.right).toBeLessThan(width)
    })

    test('two beers stand side by side, each with its words below', async ({ page }) => {
      await openActivity(page, ['Pipeau', 'Sornette'])
      const first = await edgesOfBeer(page, 'Pipeau')
      const second = await edgesOfBeer(page, 'Sornette')
      expect(first.cheer.top).toBeGreaterThan(first.photo.bottom)
      expect(second.photo.left).toBeGreaterThan(first.photo.right)
    })
  })
}
