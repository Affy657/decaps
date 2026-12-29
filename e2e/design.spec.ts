import { readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const OPENED = [
  { name: 'Sheet', screenshot: 'OpenSheet' },
  { name: 'InfoBubble', screenshot: 'OpenInfoBubble' },
]
const SCREENSHOT_MS = 2000
const SHOW_ALONE = `
  main:has([data-alone]) section:not([data-alone], [data-alone] *, :has([data-alone])) {
    display: none;
  }`

async function openGallery(page: Page, theme: string) {
  await page.goto('/design')
  await page.addStyleTag({ content: SHOW_ALONE })
  const gallery = page.locator(`[data-theme="${theme}"]`)
  await expect(gallery).toBeVisible()
  await page.waitForLoadState('networkidle')
  const names = await gallery.getByRole('region').getByRole('heading', { level: 2 }).allInnerTexts()

  const showAlone = async (name: string) => {
    await page
      .locator('[data-alone]')
      .evaluateAll((shown) => shown.forEach((element) => element.removeAttribute('data-alone')))
    const specimen = gallery.getByRole('region', { name, exact: true, includeHidden: true })
    await specimen.evaluate((element) => element.setAttribute('data-alone', ''))
    return specimen
  }

  return { names, showAlone }
}

for (const theme of ['light', 'dark'] as const) {
  test(`the ${theme} components look like their reference screenshots`, async ({ page }) => {
    const { names, showAlone } = await openGallery(page, theme)
    test.setTimeout(test.info().timeout + names.length * SCREENSHOT_MS)
    for (const name of names) {
      await expect.soft(await showAlone(name)).toHaveScreenshot(`${name}-${theme}.png`)
    }
    const references = readdirSync(dirname(test.info().snapshotPath('any.png')))
      .filter((file) => file.endsWith(`-${theme}.png`))
      .map((file) => file.replace(`-${theme}.png`, ''))
    expect(new Set(references)).toEqual(
      new Set([...names, ...OPENED.map(({ screenshot }) => screenshot)]),
    )
  })

  for (const { name, screenshot } of OPENED) {
    test(`the open ${name} looks like its ${theme} reference screenshot`, async ({ page }) => {
      const { showAlone } = await openGallery(page, theme)
      const specimen = await showAlone(name)
      await specimen.getByRole('button').first().click()
      await expect(page).toHaveScreenshot(`${screenshot}-${theme}.png`)
    })
  }
}
