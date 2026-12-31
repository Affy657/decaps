import { expect, test } from '@playwright/test'
import { openAsMember } from './account'
import { showToCamera } from './camera'
import { collectConsoleErrors } from './console'
import {
  addUnknownBeer,
  answerCode,
  CODE,
  describeBeer,
  gained,
  nextLevel,
  notOwned,
  openFirstLookAlike,
  openLookAlike,
  progress,
  scan,
  sendFirstBeer,
  suggestBeers,
} from './scan'

test.use({ contextOptions: { reducedMotion: 'reduce' }, serviceWorkers: 'block' })

test('a member rates the beer that they scanned, then adds it all in one press', async ({
  page,
}) => {
  await scan(page, notOwned)
  await page.route(/\/api\/me\/scans$/, (route) =>
    route.fulfill({ json: { ...gained, outcome: 'newBeer', beerCount: 20, progress } }),
  )
  await page.locator('[data-star="4"]').click()
  await page.getByRole('button', { name: 'Aimer cette bière' }).click()
  const addition = page.waitForRequest(/\/api\/me\/scans$/)
  await page.getByRole('button', { name: 'Ajouter la bière' }).click()
  expect((await addition).postDataJSON()).toMatchObject({ opinion: { rating: 4, liked: true } })
  await expect(page).toHaveURL('/app/collection/la-factice-blonde')
})

test('a member sees the level that a beer brings, adds it, then lands on its page', async ({
  page,
}) => {
  await scan(page, { ...notOwned, gainedTier: 'silver', nextProgress: nextLevel })
  await page.route(/\/api\/me\/scans$/, (route) =>
    route.fulfill({ json: { ...gained, outcome: 'newBeer', beerCount: 20, progress: nextLevel } }),
  )
  await expect(page.getByText('Capsule Argent')).toBeVisible()
  await expect(page.getByText('Tu passes au niveau 6')).toBeVisible()
  await page.getByRole('button', { name: 'Ajouter la bière' }).click()
  await expect(page).toHaveURL('/app/collection/la-factice-blonde')
  await expect(page.getByRole('heading', { name: 'La Factice Blonde' })).toBeInViewport()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page).toHaveURL('/app/collection')
})

test('a member says that the scanned beer is the wrong one, then changes their mind', async ({
  page,
}) => {
  await scan(page, notOwned)
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('button', { name: 'Pas la bonne ?' }).click()
  const name = page.getByLabel('Nom de la bière')
  await name.click()
  await name.pressSequentially('Autre')
  await expect(name).toHaveValue('Autre')
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeVisible()
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await expect(page.getByRole('button', { name: 'Pas la bonne ?' })).toBeVisible()
})

test('a member adds a beer that the catalog does not know', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await addUnknownBeer(page)
  await describeBeer(page)
  const addition = page.waitForRequest(/\/api\/codes$/)
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()
  const sent = await addition
  expect(sent.headers()['content-type']).toContain('multipart/form-data')
  expect(sent.postDataBuffer()?.toString('latin1')).toMatch(/name="format"\s+can33\s/)
  expect(errors).toEqual([])
})

test('a member learns that their beer is already in the catalog', async ({ page }) => {
  await openLookAlike(page)
  const addition = page.waitForRequest(/\/api\/codes$/)
  await page.getByRole('button', { name: 'Oui, c’est elle' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect((await addition).postDataBuffer()?.toString('latin1')).toMatch(/name="beerId"\s+canular\s/)
})

test('a first beer that is already in the catalog is still checked before it leaves', async ({
  page,
}) => {
  await openFirstLookAlike(page)
  await page.getByRole('button', { name: 'Oui, c’est elle' }).click()
  await expect(page.getByRole('dialog', { name: 'C’est celle-ci ?' })).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Tout est juste ?' })).toBeFocused()
  const addition = page.waitForRequest(/\/api\/codes$/)
  await page.getByRole('button', { name: 'J’ai vérifié, j’envoie' }).click()
  await addition
})

test('a member says that it is another beer, then writes its version', async ({ page }) => {
  await openLookAlike(page)
  await page.getByRole('button', { name: 'Non, une autre' }).click()
  await expect(page.getByLabel('Version')).toBeFocused()
  await page.keyboard.type('Noire')
  const addition = page.waitForRequest(/\/api\/codes$/)
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  expect((await addition).postDataBuffer()?.toString('utf8')).toMatch(
    /name="name"\s+Canular Noire\s/,
  )
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()
})

test('a member checks the first beer that they add before it leaves', async ({ page }) => {
  const additions: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('/api/codes')) additions.push(request.method())
  })
  await sendFirstBeer(page)
  expect(additions).toEqual([])
  await page.getByRole('button', { name: 'J’ai vérifié, j’envoie' }).click()
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()
  expect(additions).toEqual(['POST'])
})

test('a member types a code instead of filming it', async ({ page }) => {
  await openAsMember(page, '/app/scan')
  await answerCode(page, { outcome: 'pack' })
  await page.getByRole('button', { name: 'Taper le code' }).click()
  await page.getByRole('textbox', { name: 'Chiffres du code' }).fill(CODE)
  await page.getByRole('button', { name: 'Valider le code' }).click()
  await expect(page.getByRole('heading', { name: 'Bien tenté !' })).toBeVisible()
})

test('a member scans the QR code of a friend, sees their profile, then goes back', async ({
  page,
  baseURL,
}) => {
  const errors = collectConsoleErrors(page)
  await showToCamera(page, `${baseURL}/Lucas`, { format: 'QRCode' })
  await openAsMember(page, '/app/friends/search')
  await page.getByRole('link', { name: 'Scanner son QR code' }).click()
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
  await expect(page).toHaveURL('/app/members/Lucas')
  await expect(page.getByRole('heading', { name: 'Lucas' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page).toHaveURL('/app/friends/search')
  expect(errors).toEqual([])
})

test('a phone that already filmed opens the camera at once', async ({ page }) => {
  await scan(page, { outcome: 'pack' })
  const refusal = page.getByRole('heading', { name: 'Bien tenté !' })
  await expect(refusal).toBeVisible()
  await page.goto('/app/collection')
  await page.getByRole('link', { name: 'Scanner' }).click()
  await expect(refusal).toBeVisible()
})

for (const [height, width] of [
  [568, 320],
  [640, 360],
]) {
  test(`a beer to add shows its button at once on a phone of ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await scan(page, notOwned)
    await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeInViewport({
      ratio: 0.8,
    })
    await expect(page.getByRole('button', { name: 'Ajouter la bière' })).toBeInViewport({
      ratio: 0.8,
    })
  })
}

test('the answer to a typed code is shown from its top', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openAsMember(page, '/app/scan')
  await answerCode(page, {
    ...gained,
    outcome: 'alreadyOwned',
    addedAt: '2026-12-20T18:00:00Z',
  })
  await page.getByRole('button', { name: 'Taper le code' }).click()
  await page.getByRole('textbox', { name: 'Chiffres du code' }).fill(CODE)
  await page.getByRole('button', { name: 'Valider le code' }).click()
  await expect(page.getByRole('heading', { name: 'Tu l’as déjà' })).toBeInViewport()
})

test('the beers already in the catalog show above the keyboard while their name is typed', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await suggestBeers(page)
  const lastBeer = page.getByRole('button', { name: 'Canular Mystère' })
  await expect
    .poll(async () => {
      const box = await lastBeer.boundingBox()
      return box === null ? Infinity : box.y + box.height
    })
    .toBeLessThan(740 / 2)
  await expect(page.getByLabel('Nom de la bière')).toBeInViewport({ ratio: 1 })
})
