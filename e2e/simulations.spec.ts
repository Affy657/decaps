import { expect, test, type Page } from '@playwright/test'
import { openAsAdmin } from './admin'
import { shootBeer, takePhoto } from './beerPhoto'
import { showToCamera } from './camera'
import { crashOf, findCutTexts, widthOf } from './fit'
import { CODE } from './scan'

type Case = {
  readonly place: string
  readonly name: string
  readonly width: number | undefined
}

type Places = Readonly<Record<string, readonly string[]>>

const RECAPS = 'Ce qui a changé'
const PLACES = [
  'Bière trouvée',
  'Code inconnu',
  'Canette',
  'Limites et pannes',
  'Collection',
  RECAPS,
  'Actualité',
  'Amis',
  'Profil',
  'Blâmes',
  'Compte',
  'Outils',
  'Arrivée',
  'Appli',
  'Admin',
]
const CAP = /Touche pour décapsuler/
const CRASH = 'L’appli plante'
const NEVER_OPENS = 'Ouverture lente'
const LOADING = 'Chargement'
const LOSES_NETWORK = 'Ajout sans réseau'
const CASE_MS = 8000
const FORMAT_TO_CHOOSE = 'Format à choisir'
const FOUND_BEERS = [
  'Nouvelle bière',
  'Nouvelle bière, des albums avancent',
  'Nouvelle bière, fiche presque vide',
  'Nouvelle bière, sans photo',
  'Bière que personne n’avait',
  'Beaucoup d’amis l’ont',
  'Bière envoyée par un ami',
  'Nouveau format',
  'Nouveau format, quatre déjà là',
  FORMAT_TO_CHOOSE,
  'Nom très long',
  'Nouvelle capsule',
  'Passage de niveau',
  'Toute première bière',
]
const OVER_THE_LIMIT = 'Limite d’ajouts atteinte'
const REFUSED: Places = {
  'Limites et pannes': ['Ajout en panne', OVER_THE_LIMIT, LOSES_NETWORK],
}
const ADDED: Places = { 'Bière trouvée': FOUND_BEERS, ...REFUSED }
const LEADING_TO_BEER: Places = {
  'Bière trouvée': ['Bière déjà dans la collection'],
  'Limites et pannes': [OVER_THE_LIMIT],
}
const ADD = /^Ajouter (la bière|le format)$/
const BEER_PAGE = /\/app\/collection\/[^/]+$/
const OPENS_A_SHEET = /^(?:Passkey|Installation) proposée/
const NEARLY_EMPTY = /presque vide/i
const WITHOUT_PHOTO: Places = {
  'Bière trouvée': ['Nouvelle bière, fiche presque vide', 'Nouvelle bière, sans photo'],
  Collection: ['Bière sans photo', 'Fiche presque vide', 'Fiche presque vide, envoi raté'],
}
const POOR_PHOTOS: Readonly<Record<string, string>> = {
  'Photo trop sombre': 'On n’y voit rien !',
  'Photo sous une lumière colorée': 'Ambiance boîte de nuit',
  'Photo floue': 'Ça a bougé !',
}
const START = '/app/friends'
const FOLLOWERS = '/app/friends/followers'
const RETRIES_MS = 15_000

test.use({
  actionTimeout: RETRIES_MS,
  contextOptions: { reducedMotion: 'reduce' },
  serviceWorkers: 'block',
})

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
  await sheetOf(page).getByRole('button', { name: 'Voir les autres pages' }).click()
  await sheetOf(page).getByRole('button', { name: place, exact: true }).click()
  return sheetOf(page).locator('fieldset').last().getByRole('button')
}

const isAmong = (places: Places, { place, name }: Case) => places[place]?.includes(name) ?? false

const visitOf = (page: Page) => page.evaluate(() => JSON.stringify(window.history.state))

const isStill = (page: Page) =>
  page.evaluate(
    () =>
      [...document.images].every((image) => {
        const { top, right, bottom, left } = image.getBoundingClientRect()
        const isOnScreen =
          bottom > 0 && right > 0 && top < window.innerHeight && left < window.innerWidth
        return image.complete || !isOnScreen || !image.checkVisibility()
      }) &&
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
  if (OPENS_A_SHEET.test(name)) await expect(page.getByRole('dialog')).toBeVisible()
  if (name === NEVER_OPENS) return expect(page.getByRole('status').first()).toBeVisible()
  const heading = page.getByRole('heading').first()
  await expect(heading).toBeVisible({ timeout: RETRIES_MS })
  if (name !== LOADING) await expect(waitingOf(page)).toHaveCount(0, { timeout: RETRIES_MS })
  return expect.poll(() => isStill(page), name).toBe(true)
}

function pictureOf(name: string) {
  return test.info().outputPath(`${name.replaceAll(/[^\p{L}\d]+/gu, '-')}.png`)
}

async function checkFit(page: Page, name: string, width: number | undefined) {
  await expect.poll(() => widthOf(page), name).toBe(width)
  await expect.poll(() => findCutTexts(page), name).toEqual([])
  await page.screenshot({ path: pictureOf(name) })
}

async function checkCase(page: Page, { place, name, width }: Case) {
  const previousVisit = await visitOf(page)
  await sheetOf(page).getByRole('button', { name, exact: true }).click()
  await expect(sheetOf(page)).toBeHidden()
  await expect.poll(() => visitOf(page), name).not.toBe(previousVisit)
  await waitForCase(page, name)
  if (place === RECAPS) await expect(page.getByRole('button', { name: CAP })).toBeVisible()
  await expect(crashOf(page), name).toHaveCount(name === CRASH ? 1 : 0)
  await checkFit(page, name, width)
}

const nameOfBeer = async (page: Page) =>
  (await page.getByRole('heading', { level: 2 }).first().textContent()) ?? ''

async function waitForPageOf(page: Page, beer: string) {
  await expect(page).toHaveURL(BEER_PAGE)
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: beer, exact: true })).toBeVisible()
}

async function checkAddition(page: Page, simulated: Case) {
  const { name, width } = simulated
  const add = page.getByRole('button', { name: ADD })
  if (!isAmong(ADDED, simulated)) {
    await expect(add, name).toHaveCount(0)
    return
  }
  if (name === FORMAT_TO_CHOOSE) {
    await page.getByRole('radio', { name: 'Canette' }).check()
    await page.getByRole('radio', { name: '50 cl' }).check()
  }
  const beer = await nameOfBeer(page)
  await add.click()
  if (isAmong(REFUSED, simulated)) await expect(add).toBeHidden()
  else await waitForPageOf(page, beer)
  await waitForCase(page, name)
  await checkFit(page, `${name}, once added`, width)
}

async function checkPageOfBeer(page: Page, simulated: Case) {
  const { name, width } = simulated
  const see = page.getByRole('link', { name: 'Voir la bière' })
  if (!isAmong(LEADING_TO_BEER, simulated)) {
    await expect(see, name).toHaveCount(0)
    return
  }
  const beer = await nameOfBeer(page)
  await see.click()
  await waitForPageOf(page, beer)
  await waitForCase(page, name)
  await checkFit(page, `${name}, page of the beer`, width)
}

async function checkPhoto(page: Page, simulated: Case) {
  const { name, width } = simulated
  const take = page.getByRole('link', { name: /^(Il manque sa|Sa) photo/ })
  if (!isAmong(WITHOUT_PHOTO, simulated)) {
    await expect(take, name).toHaveCount(0)
    return
  }
  if (NEARLY_EMPTY.test(name)) await page.getByRole('button', { name: /^Il manque .* et / }).click()
  await take.click()
  await takePhoto(page)
  await checkFit(page, `${name}, once taken`, width)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.getByRole('button', { name: 'Voir la bière' }).click()
  await expect(page.getByRole('heading', { name: 'Merci pour la photo !' })).toBeHidden()
  await waitForCase(page, name)
  await expect(page.getByText(/^Il manque .*photo/), name).toHaveCount(0)
  await checkFit(page, `${name}, once sent`, width)
}

async function checkPoorPhoto(page: Page, { name, width }: Case) {
  if (!(name in POOR_PHOTOS)) return
  await shootBeer(page)
  await expect(page.getByRole('heading', { name: POOR_PHOTOS[name] })).toBeVisible()
  await checkFit(page, `${name}, once taken`, width)
}

async function checkRecap(page: Page, { name, width }: Case) {
  const cap = page.getByRole('button', { name: CAP })
  if (!(await cap.isVisible())) return
  await cap.click()
  const take = page.getByRole('dialog').getByRole('button', { name: /^(Je prends|Trop bien)/ })
  await expect(take).toBeInViewport({ ratio: 1 })
  await expect.poll(() => isStill(page), name).toBe(true)
  await checkFit(page, `${name}, once open`, width)
  await take.click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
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
    const writes = countWrites(page)
    await showToCamera(page, CODE)
    await openAsAdmin(page, START)
    const names = await (await openCases(page, place)).allTextContents()
    expect(names).not.toEqual([])
    for (const places of [ADDED, LEADING_TO_BEER, WITHOUT_PHOTO]) {
      expect(names).toEqual(expect.arrayContaining([...(places[place] ?? [])]))
    }
    test.setTimeout(test.info().timeout + names.length * CASE_MS)
    for (const name of names) {
      await test.step(name, async () => {
        const simulated = { place, name, width: viewport?.width }
        await checkCase(page, simulated)
        await checkAddition(page, simulated)
        await checkPageOfBeer(page, simulated)
        await checkPhoto(page, simulated)
        await checkPoorPhoto(page, simulated)
        await checkRecap(page, simulated)
        await leaveCase(page, name)
        await openCases(page, place)
      })
    }
    expect(writes).toEqual([])
  })
}

const CASES_OF_PAGES = [
  { address: '/app/scan', shown: 'Nouveau format', hidden: 'Très grande collection' },
  { address: '/app/collection', shown: 'Très grande collection', hidden: 'Liste d’envies' },
  { address: '/app/friends', shown: 'Aucun ami', hidden: 'Membre introuvable' },
  { address: '/app/settings', shown: 'Compte suspendu', hidden: 'Hors ligne' },
  { address: '/app/admin/reviews', shown: 'Rien à faire', hidden: 'Bière à créer' },
]

for (const { address, shown, hidden } of CASES_OF_PAGES) {
  test(`the blue flask only shows the cases of ${address}, and fits the phone`, async ({
    page,
    viewport,
  }) => {
    await showToCamera(page, CODE)
    await openAsAdmin(page, START)
    await page.goto(address)
    await page.getByRole('button', { name: 'Tester un cas' }).click()
    const sheet = sheetOf(page)
    await expect(sheet.getByRole('button', { name: shown, exact: true })).toBeVisible()
    await expect(sheet.getByRole('button', { name: hidden, exact: true })).toHaveCount(0)
    await expect.poll(() => isStill(page)).toBe(true)
    await checkFit(page, `flask on ${address}`, viewport?.width)
  })
}

const TRIAL_REQUEST = /\/api\/admin\/notifications\/trial$/
const TRIALS = [
  { outcome: 'no device', answer: { json: { devices: 0, reached: 0 } }, shown: /^Aucun appareil/ },
  {
    outcome: 'muted',
    answer: { json: { devices: 1, reached: 0, isMuted: true } },
    shown: /^Tu as coupé/,
  },
  { outcome: 'sent', answer: { json: { devices: 2, reached: 1 } }, shown: /^Partie vers/ },
  {
    outcome: 'second check',
    answer: { status: 403, json: { code: 'secondCheckNeeded' } },
    shown: /nouveau code/,
  },
]

for (const { outcome, answer, shown } of TRIALS) {
  test(`the flask of the choice of notifications sends a real notification, and fits the phone: ${outcome}`, async ({
    page,
    viewport,
  }) => {
    await openAsAdmin(page, START)
    await page.route(TRIAL_REQUEST, (route) => route.fulfill(answer))
    await page.goto('/app/settings/notifications')
    await page.getByRole('button', { name: 'Tester un cas' }).click()
    const sheet = sheetOf(page)
    await sheet.getByRole('button', { name: 'Notifications', exact: true }).click()
    await sheet.getByRole('button', { name: 'Ton info est validée' }).click()
    await expect(sheet.getByText(shown)).toBeInViewport({ ratio: 1 })
    await expect.poll(() => isStill(page)).toBe(true)
    await checkFit(page, `notifications, ${outcome}`, viewport?.width)
  })
}

const FROM_MEMBER_PAGES = [
  { place: 'Blâmes', name: 'Compte suspendu', address: '/app/collection', shown: /suspendu/ },
  { place: 'Arrivée', name: 'Trop de codes demandés', address: '/app/sign-in', shown: /email/ },
  { place: 'Arrivée', name: 'Lien d’une bière', address: '/beers/pipeau', shown: /Pipeau/ },
  { place: 'Arrivée', name: 'Sans invitation', address: '/', shown: /Bêta privée/ },
  { place: 'Arrivée', name: 'Google : refusé', address: '/', shown: /n’a pas marché/ },
]

for (const { place, name, address, shown } of FROM_MEMBER_PAGES) {
  test(`${name} opens its own page from the page of a member, then goes back there`, async ({
    page,
  }) => {
    await openAsAdmin(page, FOLLOWERS)
    await openCases(page, place)
    await sheetOf(page).getByRole('button', { name, exact: true }).click()
    await expect(page.getByText(shown).first()).toBeVisible()
    await expect(page).toHaveURL((url) => url.pathname === address)
    await page.getByRole('button', { name: 'Tester un cas' }).click()
    await page.getByRole('button', { name: 'Arrêter le test' }).click()
    await expect(page.getByRole('heading', { name: 'Tes potes' })).toBeVisible()
    await expect(page).toHaveURL(FOLLOWERS)
  })
}

test('a simulated scan goes through the camera, then asks before it adds the beer', async ({
  page,
}) => {
  await showToCamera(page, '2000000000022')
  await page.addInitScript(() => localStorage.setItem('camera', 'allowed'))
  await openAsAdmin(page, START)
  await openCases(page, 'Bière trouvée')
  await sheetOf(page).getByRole('button', { name: 'Nouvelle bière', exact: true }).click()
  await expect(page.getByText('Vise le code')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Nouvelle bière' })).toBeVisible()
  await page.getByRole('button', { name: ADD }).click()
  await expect(page).toHaveURL(BEER_PAGE)
})
