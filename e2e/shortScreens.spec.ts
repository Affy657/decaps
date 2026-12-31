import { expect, test } from '@playwright/test'
import { openAsMember } from './account'

test.use({ viewport: { width: 667, height: 375 } })

test('the choice of the favorites leaves room for the beers on a phone held sideways', async ({
  page,
}) => {
  await openAsMember(page, '/app/profile/favorites')
  const beer = page.getByRole('button', { name: /^La Factice Blonde/ }).first()
  await expect(beer).toBeVisible()
  await beer.scrollIntoViewIfNeeded()
  const isReachable = await beer.evaluate((button) => {
    const { left, top, width, height } = button.getBoundingClientRect()
    return button.contains(document.elementFromPoint(left + width / 2, top + height / 2))
  })
  expect(isReachable).toBe(true)
})
