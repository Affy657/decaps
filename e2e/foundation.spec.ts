import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './console'

test('the scan page greets the player', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lancer la caméra' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
})

test('an unknown route offers a way back', async ({ page }) => {
  await page.goto('/nowhere')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
  await page.getByRole('link', { name: 'Retour au scan' }).click()
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
})

test('the design page renders both themes without any console error', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await page.goto('/design')
  await expect(page.getByRole('heading', { name: 'Clair' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sombre' })).toBeVisible()
  expect(errors).toEqual([])
})

test('a star takes a whole star, then a half on the second tap', async ({ page }) => {
  await page.goto('/design')
  const slider = page.getByRole('slider', { name: 'Ta note' }).first()
  await expect(slider).toHaveValue('3.5')
  const fifthStar = page.locator('[data-star="5"]').first()
  await fifthStar.click()
  await expect(slider).toHaveValue('5')
  await fifthStar.click()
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

test.describe('on an English phone', () => {
  test.use({ locale: 'en-GB' })

  test('the scan page speaks English', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Allow the camera' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})
