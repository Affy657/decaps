import { expect, test } from '@playwright/test'
import { answerMember, openAsMember } from './account'

test('the bottom bar shows the new page at once, without moving', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await answerMember(page)
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  const duringMove = page.evaluate(async () => {
    let parts: string[] = []
    while (parts.length === 0) {
      await new Promise(requestAnimationFrame)
      parts = document
        .getAnimations()
        .map(({ effect }) => (effect instanceof KeyframeEffect ? (effect.pseudoElement ?? '') : ''))
        .filter((name) => name.startsWith('::view-transition'))
    }
    const newBar = getComputedStyle(document.documentElement, '::view-transition-new(bottom-bar)')
    return {
      isNewBarShown: newBar.display !== 'none',
      movingParts: parts.filter((name) => /current-tab|(old|new)\(bottom-bar\)/.test(name)),
    }
  })
  await page.getByRole('link', { name: 'Profil' }).click()
  expect(await duringMove).toEqual({ isNewBarShown: true, movingParts: [] })
})
