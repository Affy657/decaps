import { expect, test } from '@playwright/test'

test('the scan page greets the player', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Scanner une bière' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lancer la caméra' })).toBeVisible()
})

test('an unknown route offers a way back', async ({ page }) => {
  await page.goto('/nulle-part')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
  await page.getByRole('link', { name: 'Retour au scan' }).click()
  await expect(page.getByRole('heading', { name: 'Scanner une bière' })).toBeVisible()
})

test('the design page renders both themes without any console error', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/design')
  await expect(page.getByRole('heading', { name: 'Clair' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sombre' })).toBeVisible()
  expect(errors).toEqual([])
})

test('a star rating follows the finger by half stars', async ({ page }) => {
  await page.goto('/design')
  const slider = page.getByRole('slider', { name: 'Ta note' }).first()
  await expect(slider).toHaveValue('3.5')
  const box = await page.locator('input[type="range"]').first().boundingBox()
  if (box === null) throw new Error('The rating has no size.')
  await page.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2)
  await expect(slider).toHaveValue('4.5')
})

test('a sheet opens, closes on the scrim and gives the focus back', async ({ page }) => {
  await page.goto('/design')
  const opener = page.getByRole('button', { name: 'Ouvrir la feuille' }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: "C'est laquelle ?" })).toBeVisible()
  await page.getByRole('button', { name: 'Fermer' }).click({ position: { x: 20, y: 20 } })
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
})
