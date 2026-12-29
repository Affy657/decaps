import { expect, test } from '@playwright/test'
import { openRecoveryCodes } from './secondCheck'

test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

test('each recovery code stays whole on the smallest phone', async ({ page }) => {
  await openRecoveryCodes(page)
  const lines = await page
    .getByRole('list', { name: 'Codes de secours' })
    .getByRole('listitem')
    .evaluateAll((codes) =>
      codes.map((code) => {
        const range = document.createRange()
        range.selectNodeContents(code)
        return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size
      }),
    )
  expect(lines).toEqual(Array.from({ length: 10 }, () => 1))
})
