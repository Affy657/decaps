import { expect, test } from '@playwright/test'
import { answerMember, openAsMember } from './account'
import { watchNextMove } from './moves'

test('the bottom bar shows the new page at once, without moving', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await answerMember(page)
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  const move = watchNextMove(page, 'bottom-bar')
  await page.getByRole('link', { name: 'Profil' }).click()
  expect(await move).toEqual({ isShown: true, movingParts: [] })
})
