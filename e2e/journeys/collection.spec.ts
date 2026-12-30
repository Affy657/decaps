import { expect } from '@playwright/test'
import { showToCamera } from '../camera'
import { test } from './journey'
import { BARCODE, MEMBER_STATE, readCollection, recordScan, signUp } from './member'

const BEER = 'La Factice Blonde'
const NOBODY = { cookies: [], origins: [] }

test('a member scans a new beer, which stays in the collection', async ({ page }) => {
  await showToCamera(page, BARCODE)
  await signUp(page, 'Scan')
  await page.goto('/app/scan')
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
  await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeVisible()
  await page.locator('[data-star="4"]').click()
  expect(await readCollection(page.request)).toEqual([])
  await page.getByRole('button', { name: 'Je l’ajoute' }).click()
  await expect(page.getByRole('heading', { name: 'Ajoutée !' })).toBeVisible()
  expect(await readCollection(page.request)).toMatchObject([{ rating: 4 }])
  await expect(page.getByRole('button', { name: 'Voir mon niveau' })).toBeVisible()
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('link', { name: 'Voir la bière' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: BEER })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Aimer cette bière' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page).toHaveURL('/app/collection')
  await expect(page.getByRole('heading', { name: '1 bière' })).toBeVisible()
  await expect(page.getByRole('link', { name: new RegExp(`^${BEER}`) })).toBeVisible()
})

test('a member rates, describes and likes a beer, removes it, then takes it back', async ({
  page,
}) => {
  await signUp(page, 'Note')
  await recordScan(page.request, BARCODE)
  await page.goto('/app/collection')
  const card = page.getByRole('link', { name: new RegExp(`^${BEER}`) })
  await card.click()
  const like = page.getByRole('button', { name: 'Aimer cette bière' })
  const liked = page.waitForResponse((response) => response.url().endsWith('/like'))
  await like.click()
  expect((await liked).ok()).toBe(true)
  const rated = page.waitForResponse((response) => response.url().endsWith('/rating'))
  await page.locator('[data-star="4"]').click()
  expect((await rated).ok()).toBe(true)

  await page.getByRole('button', { name: 'Noter le goût' }).click()
  await page
    .getByRole('radiogroup', { name: 'Amère' })
    .getByRole('radio', { name: '4 sur 5' })
    .click()
  const described = page.waitForResponse((response) => response.url().endsWith('/taste'))
  await page.getByRole('button', { name: 'Valider' }).click()
  expect((await described).ok()).toBe(true)

  await page.reload()
  await expect(page.getByRole('button', { name: 'Goût noté' })).toBeVisible()
  await expect(like).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('slider', { name: 'Ta note' })).toHaveValue('4')
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('button', { name: 'Supprimer la bière' }).click()
  const removed = page.waitForResponse((response) => response.request().method() === 'DELETE')
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer la bière' }).click()
  expect((await removed).ok()).toBe(true)
  await expect(page).toHaveURL('/app/collection')
  await expect(card).toBeHidden()
  expect(await readCollection(page.request)).toEqual([])
  const restored = page.waitForResponse((response) => response.url().endsWith('/restore'))
  await page.getByRole('button', { name: 'Annuler' }).click()
  expect((await restored).ok()).toBe(true)
  await page.reload()
  await expect(card).toHaveAccessibleName(/note 4 sur 5/)
})

test.describe('with a beer already scanned', () => {
  test.use({ storageState: MEMBER_STATE })

  test('a visitor opens the link of a beer without an account', async ({ page, browser }) => {
    await page.goto('/app/collection')
    await page.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
    await expect(page.getByRole('heading', { name: BEER })).toBeVisible()
    const link = page.url().replace('/app/collection/', '/beers/')
    const elsewhere = await browser.newContext({ storageState: NOBODY })
    const visitor = await elsewhere.newPage()
    await visitor.goto(link)
    await expect(visitor.getByRole('heading', { name: BEER })).toBeVisible()
    await expect(visitor.getByRole('link', { name: 'Ouvrir Décaps’' })).toBeVisible()
    await elsewhere.close()
    await page.goto(link)
    await expect(page).toHaveURL(/\/app\/collection\//)
  })

  test('a member finds their beers again when the server cannot be reached', async ({ page }) => {
    await page.goto('/app/collection')
    const card = page.getByRole('link', { name: new RegExp(`^${BEER}`) })
    await expect(card).toBeVisible()
    await page.route(/^https?:\/\/[^/]+\/api\//, (route) => route.abort())
    await page.reload()
    await expect(page.getByText(/^De mémoire/)).toBeVisible()
    await card.click()
    await expect(page.getByRole('heading', { name: BEER })).toBeVisible()
  })

  test('a member reads the story of a beer, then the page of its brewery', async ({ page }) => {
    await page.goto('/app/collection')
    await page.getByRole('link', { name: new RegExp(`^${BEER}`) }).click()
    await expect(page.getByText(/servie à l'entracte/)).toBeVisible()
    await page.getByRole('link', { name: 'Brasserie de la Factice Belgique' }).click()
    await expect(page.getByRole('heading', { name: 'Brasserie de la Factice' })).toBeVisible()
    await expect(page.getByText('1 sur 3')).toBeVisible()
    await expect(page.getByRole('link', { name: new RegExp(`^${BEER}`) })).toBeVisible()
  })
})
