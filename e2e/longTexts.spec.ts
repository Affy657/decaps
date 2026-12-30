import { expect, test, type Locator, type Page } from '@playwright/test'
import { openAsMember, PROFILE } from './account'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { answerCode, CODE } from './scan'

const LONG_NAME = 'La Très Véritable et Très Ancienne Bière Inventée du Canular '
  .repeat(3)
  .slice(0, 160)
const LONG_WORD = 'Anticonstitutionnellement'.repeat(3)
const WIDE_WORD = 'Calembredaine'
const FORMATS = ['bottle33', 'can50', 'bottle75', 'keg500'].map((format) => ({
  format,
  volumeCentiliters: null,
  addedAt: '2026-12-22T12:00:00Z',
}))
const [sample] = SAMPLE_COLLECTION.beers
const BEERS = [
  { ...sample, id: 'long-name', name: LONG_NAME, formats: FORMATS },
  { ...sample, id: 'long-word', name: LONG_WORD, formats: FORMATS.slice(0, 1) },
  { ...sample, id: 'usual-name', name: 'Pipeau', formats: FORMATS.slice(0, 1) },
  { ...sample, id: 'wide-word', name: WIDE_WORD, formats: FORMATS.slice(0, 1) },
  { ...sample, id: 'short-words', name: 'Canular Cerise', formats: FORMATS.slice(0, 1) },
]
const THEIR_BEERS = BEERS.map((beer) => ({ ...beer, rating: beer.id === 'long-name' ? 0.5 : 4.5 }))
const FAVORITES = BEERS.slice(0, 3).map(({ id, name }) => ({
  beerId: id,
  beerName: name,
  beerColor: 'red',
  catalogPhoto: null,
  format: 'can50',
}))
const MEMBERS = ['Capucine', 'Anne-Charlotte_Marie', 'W'.repeat(20)].map((username) => ({
  username,
  badgeColor: 'green',
  tier: 'brewer',
  photo: null,
  beerCount: 57,
  followed: true,
}))
const ADDED_BEERS = ['toCheck', 'approved', 'rejected'].map((status) => ({
  id: status,
  beerId: 'wide-word',
  beerName: WIDE_WORD,
  kind: 'newBeer',
  status,
  addedAt: '2026-12-22T12:00:00Z',
}))
const PILES = Array.from({ length: 12 }, (_, place) => ({
  ...MEMBERS[2 - (place % 3)],
  username: `${place}${'W'.repeat(18)}`,
  isYou: place === 9,
  beerCount: 1244 - place,
  colors: [{ color: 'blonde', beerCount: 1244 - place }],
}))

const [LONG_BEER, WIDE_BEER] = FAVORITES.map(({ beerId, beerName, beerColor, format }) => ({
  id: beerId,
  name: beerName,
  color: beerColor,
  format,
  catalogPhoto: null,
}))
const RECIPIENTS = MEMBERS.map((member) => ({ ...member, hasBeer: false, isSent: false }))
const SENDERS = MEMBERS.map((member) => ({ ...member, word: 'lookAtTheLabel', rating: 4.5 }))
const SENT_BEERS = {
  received: SENDERS.map((sentBy) => ({ sentBy, beer: LONG_BEER })),
  tasted: MEMBERS.map((member) => ({ ...member, beer: WIDE_BEER, rating: 0.5, ownRating: 4.5 })),
}

const SENT_TO_ME = {
  ...sample,
  id: 'sent-to-me',
  name: LONG_NAME,
  friends: [],
  totals: { memberCount: 3, ratingCount: 0, averageRating: null, likeCount: null },
  isChecked: true,
  tasteProfile: null,
  info: {
    brewery: { id: 'long-name', name: LONG_NAME, country: 'be' },
    story: { french: LONG_WORD.repeat(8), english: LONG_WORD.repeat(8) },
  },
  sentBy: SENDERS,
  completedBy: MEMBERS.map(({ username }) => username),
}
const TO_CHECK = {
  ...SENT_TO_ME,
  id: 'to-check',
  name: null,
  color: null,
  style: null,
  alcoholByVolume: null,
  isChecked: false,
  info: null,
}

async function openLongTexts(page: Page, address: string) {
  await openAsMember(page, '/legal')
  await page.route(/\/api\/me\/collection$/, (route) =>
    route.fulfill({ json: { ...SAMPLE_COLLECTION, beers: BEERS, favorites: ['long-name'] } }),
  )
  await page.route(/\/api\/me\/(following|followers)$/, (route) => route.fulfill({ json: MEMBERS }))
  await page.route(/\/api\/me\/additions$/, (route) => route.fulfill({ json: ADDED_BEERS }))
  await page.route(/\/api\/me\/leaderboard$/, (route) => route.fulfill({ json: PILES }))
  await page.route(/\/api\/members\/Lucas$/, (route) =>
    route.fulfill({
      json: {
        ...PROFILE,
        tier: 'brewer',
        username: 'W'.repeat(20),
        description: 'W'.repeat(80),
        favorites: FAVORITES,
        followed: true,
        beerCount: 57,
        formatCount: 87,
        colors: [{ color: 'blonde', beerCount: 57 }],
        averageRating: 3.8,
        level: 4,
        commonBeerCount: 19,
      },
    }),
  )
  await page.route(/\/api\/members\/[^/]+\/collection$/, (route) =>
    route.fulfill({ json: THEIR_BEERS }),
  )
  await page.route(/\/api\/me\/sent-beers$/, (route) => route.fulfill({ json: SENT_BEERS }))
  await page.route(/\/api\/me\/collection\/[^/]+\/recipients$/, (route) =>
    route.fulfill({
      json: RECIPIENTS,
    }),
  )
  for (const beer of [SENT_TO_ME, TO_CHECK]) {
    await page.route(`**/api/beers/${beer.id}`, (route) => route.fulfill({ json: beer }))
  }
  await answerCode(page, { outcome: 'alreadyOwned', beer: BEERS[1], format: 'bottle33' })
  await page.goto(address)
}

const cutText = (texts: Locator) =>
  texts.evaluateAll((elements) =>
    elements
      .filter((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const { left, right } = range.getBoundingClientRect()
        return left < 0 || right > window.innerWidth
      })
      .map(({ textContent }) => textContent),
  )

const linesOf = (text: Locator) =>
  text.evaluate(
    (element) => element.clientHeight / Number.parseFloat(getComputedStyle(element).lineHeight),
  )

const linesOfText = (text: Locator) =>
  text.evaluate((element) => {
    const [letters] = element.childNodes
    const range = document.createRange()
    const lines = new Map<number, string>()
    for (const [place, letter] of Array.from(letters?.textContent ?? '').entries()) {
      range.setStart(letters, place)
      range.setEnd(letters, place + 1)
      const top = [...range.getClientRects()].at(-1)?.top ?? 0
      lines.set(top, `${lines.get(top) ?? ''}${letter}`)
    }
    return [...lines.values()].map((line) => line.trim())
  })

test.use({
  viewport: { width: 320, height: 568 },
  contextOptions: { reducedMotion: 'reduce' },
  serviceWorkers: 'block',
})

test('the beer that divides two members stays short under a long name', async ({ page }) => {
  await openLongTexts(page, '/app/members/Lucas')
  const name = page.getByRole('region', { name: 'En commun' }).getByText(LONG_NAME)
  await expect(name).toBeVisible()
  expect(await linesOf(name)).toBeLessThan(4)
})

test('the agreement keeps its bar on the smallest phone', async ({ page }) => {
  await openLongTexts(page, '/app/members/Lucas')
  const bar = page.getByRole('progressbar', { name: 'Vos goûts en commun' })
  await expect.poll(async () => (await bar.boundingBox())?.width ?? 0).toBeGreaterThan(40)
})

test('the brewery of a beer stays short under a long name', async ({ page }) => {
  await openLongTexts(page, '/app/collection/sent-to-me')
  const name = page.getByRole('link', { name: /Belgique$/ }).getByText(LONG_NAME)
  await expect(name).toBeVisible()
  expect(await linesOf(name)).toBeLessThan(4)
})

test('the figures of two members stay in their column', async ({ page }) => {
  await openLongTexts(page, '/app/members/Lucas')
  await page.route(/\/api\/members\/Lucas$/, (route) =>
    route.fulfill({
      json: {
        ...PROFILE,
        tier: null,
        favorites: [],
        followed: true,
        beerCount: 1244,
        formatCount: 12_893,
        colors: [{ color: 'blonde', beerCount: 1244 }],
        averageRating: null,
        level: 143,
        commonBeerCount: 318,
      },
    }),
  )
  await page.reload()
  const figures = page.getByRole('table', { name: 'Statistiques' }).getByRole('cell')
  await expect(figures.getByText('Aucune')).toBeVisible()
  const wide = await figures.evaluateAll((cells) =>
    cells
      .filter(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth)
      .map(({ textContent }) => textContent),
  )
  expect(wide).toEqual([])
})

test('a scan shows the whole name of a beer', async ({ page }) => {
  await openLongTexts(page, '/app/scan')
  await page.getByRole('button', { name: 'Taper le code' }).click()
  await page.getByRole('textbox', { name: 'Chiffres du code' }).fill(CODE)
  await page.getByRole('button', { name: 'Valider le code' }).click()
  const name = page.getByRole('heading', { name: LONG_WORD })
  await expect(name).toBeVisible()
  expect(await cutText(name)).toEqual([])
})

test('the question before removing a beer shows its whole name', async ({ page }) => {
  await openLongTexts(page, '/app/collection/long-word')
  await page.getByRole('button', { name: 'Plus d’actions' }).click()
  await page.getByRole('button', { name: 'Supprimer la bière' }).click()
  const question = page.getByRole('dialog').getByRole('heading')
  await expect(question).toBeVisible()
  expect(await cutText(question)).toEqual([])
})

test('the sheet that sends a beer keeps its button within reach', async ({ page }) => {
  await openLongTexts(page, '/app/collection/long-word')
  await page.getByRole('button', { name: 'Envoyer à un ami' }).click()
  const sheet = page.getByRole('dialog')
  await sheet.getByRole('button', { name: 'Capucine' }).click()
  await expect(sheet.getByRole('button', { name: 'Envoyer à 1 ami' })).toBeInViewport({ ratio: 1 })
  expect(await cutText(sheet.getByRole('heading'))).toEqual([])
})

for (const layout of ['cards', 'list']) {
  test(`a long name stops after three lines in the ${layout} of the collection`, async ({
    page,
  }) => {
    await openLongTexts(page, `/app/collection?layout=${layout}`)
    for (const name of [LONG_NAME, LONG_WORD]) {
      const shown = page.getByText(name)
      await expect(shown).toBeVisible()
      expect(await linesOf(shown)).toBeLessThan(4)
    }
  })
}

test('a long name leaves the rating on the first screen of the beer page', async ({ page }) => {
  await openLongTexts(page, '/app/collection/long-name')
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('heading', { name: 'Ta note' })).toBeInViewport({ ratio: 1 })
})

test('the explanation of a beer to check stays whole and in front', async ({ page }) => {
  await openLongTexts(page, '/app/collection/to-check')
  await page.getByRole('button', { name: /^En savoir plus : bière/ }).click()
  const bubble = page.locator('[aria-live="polite"] > p')
  await expect(bubble).toBeInViewport({ ratio: 1 })
  const isInFront = await bubble.evaluate((element) => {
    const { left, right, bottom } = element.getBoundingClientRect()
    return document.elementFromPoint((left + right) / 2, bottom - 8) === element
  })
  expect(isInFront).toBe(true)
})

test('a beer that nobody described has no empty part', async ({ page }) => {
  await openLongTexts(page, '/app/collection/to-check')
  await expect(page.getByRole('region', { name: 'Tous les membres' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'La bière', includeHidden: true })).toBeHidden()
})

for (const about of ['unités d’alcool', 'Ta note']) {
  test(`the explanation of "${about}" has the width of the screen`, async ({ page }) => {
    await openLongTexts(page, '/app/collection/usual-name')
    await page.getByRole('button', { name: `En savoir plus : ${about}` }).click()
    const bubble = page.locator('[aria-live="polite"] > p')
    await expect(bubble).toBeInViewport({ ratio: 1 })
    expect((await bubble.boundingBox())?.width).toBeGreaterThan(260)
  })
}

test('many formats scroll sideways on a small phone', async ({ page }) => {
  await openLongTexts(page, '/app/collection/long-name')
  const formats = page.getByRole('group', { name: 'Tes formats' }).getByRole('button')
  await expect(formats).toHaveCount(4)
  expect((await formats.first().boundingBox())?.x).toBeGreaterThanOrEqual(8)
  await formats.last().click()
  await expect(formats.last()).toHaveAttribute('aria-pressed', 'true')
  await expect(formats.last()).toBeInViewport({ ratio: 0.9 })
})

test('a word too wide for its tile is cut between two syllables', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit on Linux has no French dictionary, unlike an iPhone')
  await openLongTexts(page, '/app/collection')
  const name = page.getByText(WIDE_WORD)
  await expect(name).toBeVisible()
  expect(await linesOfText(name)).toEqual(['Calembre', 'daine'])
})

test('a short word goes to the next line whole', async ({ page }) => {
  await openLongTexts(page, '/app/collection')
  const name = page.getByText('Canular Cerise')
  await expect(name).toBeVisible()
  expect(await linesOfText(name)).toEqual(['Canular', 'Cerise'])
})

test('a username has more room than the button next to it', async ({ page }) => {
  await openLongTexts(page, '/app/friends/following')
  const username = page.getByText('Capucine', { exact: true })
  await expect(username).toBeVisible()
  expect(await linesOf(username)).toBeLessThan(2)
  const button = page.getByRole('button', { name: 'Ne plus suivre Capucine' })
  const [words, icon] = await Promise.all([username.boundingBox(), button.boundingBox()])
  expect(words?.width).toBeGreaterThan(2 * (icon?.width ?? 0))
})

test('the state of a sent beer leaves its name on one line', async ({ page }) => {
  await openLongTexts(page, '/app/profile/sent-beers')
  const names = page.getByText(WIDE_WORD, { exact: true })
  await expect(names).toHaveCount(ADDED_BEERS.length)
  expect(await linesOf(names.first())).toBeLessThan(2)
})

for (const { address, tab } of [
  { address: '/app/collection', tab: 'Collection' },
  { address: '/app/series', tab: 'Séries' },
]) {
  test(`the labels of the bottom bar stay apart on "${tab}"`, async ({ page }) => {
    await openLongTexts(page, address)
    const bar = page.getByRole('navigation', { name: 'Navigation' })
    await expect(bar.getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page')
    const edges = await bar.getByRole('link').evaluateAll((links) =>
      links.map((link) => {
        const range = document.createRange()
        range.selectNodeContents(link)
        const { left, right } = range.getBoundingClientRect()
        return { left, right }
      }),
    )
    const [collection, series] = edges
    expect((series?.left ?? 0) - (collection?.right ?? 0)).toBeGreaterThanOrEqual(4)
  })
}
