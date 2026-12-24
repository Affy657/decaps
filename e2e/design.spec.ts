import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark'] as const) {
  test(`the ${theme} components look like their reference screenshots`, async ({ page }) => {
    await page.goto('/design')
    const gallery = page.locator(`[data-theme="${theme}"]`)
    await expect(gallery).toBeVisible()
    await page.waitForLoadState('networkidle')
    for (const specimen of await gallery.getByRole('region').all()) {
      const name = await specimen.getByRole('heading').first().innerText()
      await expect.soft(specimen).toHaveScreenshot(`${name}-${theme}.png`)
    }
  })

  test(`the open sheet looks like its ${theme} reference screenshot`, async ({ page }) => {
    await page.goto('/design')
    const gallery = page.locator(`[data-theme="${theme}"]`)
    await gallery.getByRole('region', { name: 'Sheet' }).getByRole('button').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot(`OpenSheet-${theme}.png`)
  })
}
