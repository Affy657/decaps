import { expect, test, type Page } from '@playwright/test'
import { openAsAdmin } from './admin'
import { findCutTexts, widthOf } from './fit'

const PLACES = [
  'Compte',
  'Scan',
  'Collection',
  'Actualité',
  'Amis',
  'Profil',
  'Arrivée',
  'Appli',
  'Admin',
]
const CRASH = 'L’appli plante'
const NEVER_OPENS = 'Ouverture lente'
const LOADING = 'Chargement'
const START = '/app/friends'
const RETRIES_MS = 15_000

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

const sheetOf = (page: Page) => page.getByRole('dialog', { name: 'Tester un cas' })

const countWrites = (page: Page) => {
  const writes: string[] = []
  page.on('request', (request) => {
    if (request.method() !== 'GET') writes.push(`${request.method()} ${request.url()}`)
  })
  return writes
}

async function openCases(page: Page, place: string) {
  await page.getByRole('button', { name: 'Tester un cas' }).click()
  await sheetOf(page).getByRole('button', { name: place, exact: true }).click()
  return sheetOf(page).locator('fieldset').last().getByRole('button')
}

const visitOf = (page: Page) => page.evaluate(() => JSON.stringify(window.history.state))

const isStill = (page: Page) =>
  page.evaluate(
    () =>
      [...document.images].every((image) => image.complete) &&
      document
        .getAnimations()
        .every(
          (animation) =>
            animation.playState !== 'running' ||
            animation.effect?.getComputedTiming().endTime === Infinity,
        ),
  )

const waitingOf = (page: Page) =>
  page
    .getByRole('status', { name: LOADING })
    .or(page.getByRole('status').filter({ hasText: /arrive|On empile/ }))

async function waitForCase(page: Page, name: string) {
  if (name === NEVER_OPENS) return expect(page.getByRole('status').first()).toBeVisible()
  const heading = page.getByRole('heading').first()
  await expect(heading).toBeVisible({ timeout: RETRIES_MS })
  if (name !== LOADING) await expect(waitingOf(page)).toHaveCount(0, { timeout: RETRIES_MS })
  return expect.poll(() => isStill(page), name).toBe(true)
}

async function checkCase(page: Page, name: string, width: number | undefined) {
  const previousVisit = await visitOf(page)
  await sheetOf(page).getByRole('button', { name, exact: true }).click()
  await expect(sheetOf(page)).toBeHidden()
  await expect.poll(() => visitOf(page), name).not.toBe(previousVisit)
  await waitForCase(page, name)
  await expect.poll(() => widthOf(page), name).toBe(width)
  await expect.poll(() => findCutTexts(page), name).toEqual([])
  await page.screenshot({ path: test.info().outputPath(`${name}.png`) })
}

async function leaveCase(page: Page, name: string) {
  if (name === CRASH) await page.goto(START)
  const close = page.getByRole('dialog').getByRole('button', { name: 'Fermer' })
  if (await close.isVisible()) await close.click()
}

for (const place of PLACES) {
  test(`every simulated case of ${place} opens, fits the phone and writes nothing`, async ({
    page,
    viewport,
  }) => {
    test.slow()
    const writes = countWrites(page)
    await openAsAdmin(page, START)
    const names = await (await openCases(page, place)).allTextContents()
    expect(names).not.toEqual([])
    for (const name of names) {
      await test.step(name, async () => {
        await checkCase(page, name, viewport?.width)
        await leaveCase(page, name)
        await openCases(page, place)
      })
    }
    expect(writes).toEqual([])
  })
}

test('stopping the test brings the admin back where they were', async ({ page }) => {
  await openAsAdmin(page, START)
  await openCases(page, 'Compte')
  await sheetOf(page).getByRole('button', { name: 'Compte suspendu' }).click()
  await expect(page.getByRole('heading', { name: 'Ton compte est suspendu' })).toBeVisible()
  await page.getByRole('button', { name: 'Tester un cas' }).click()
  await page.getByRole('button', { name: 'Arrêter le test' }).click()
  await expect(page).toHaveURL(START)
  await expect(page.getByRole('heading', { name: 'Amis' })).toBeVisible()
})
