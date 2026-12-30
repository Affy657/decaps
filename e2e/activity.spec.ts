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

    test('a beer keeps its photo, its name and its button on one line', async ({ page }) => {
      await openActivity(page, [LONG_NAME, 'Pipeau'])
      for (const beer of [LONG_NAME, 'Pipeau']) {
        const { photo, name, cheer } = await edgesOfBeer(page, beer)
        expect(name.left).toBeGreaterThan(photo.right)
        expect(cheer.left).toBeGreaterThan(name.right)
        expect(cheer.right).toBeLessThan(width)
        expect(cheer.top).toBeLessThan(photo.bottom)
      }
    })

    test('a beer opens from its words and from its photo', async ({ page }) => {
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

    test('two beers stand one under the other, their buttons in a column', async ({ page }) => {
      await openActivity(page, ['Pipeau', 'Sornette'])
      const first = await edgesOfBeer(page, 'Pipeau')
      const second = await edgesOfBeer(page, 'Sornette')
      expect(second.photo.top).toBeGreaterThan(first.photo.bottom)
      expect(second.cheer.left).toBe(first.cheer.left)
    })
  })
}
