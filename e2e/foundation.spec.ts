import { expect, test } from '@playwright/test'
import {
  answerCollection,
  answerMember,
  openAsMember,
  openAsVisitor,
  withoutNetwork,
  PROFILE,
} from './account'
import { collectConsoleErrors } from './console'

const pile = (username: string, isYou: boolean, beerCount: number) => ({
  username,
  badgeColor: 'green',
  isYou,
  beerCount,
  colors: [{ color: 'blonde', beerCount }],
})

test('the home greets a visitor', async ({ page }) => {
  await openAsVisitor(page, '/')
  await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
})

test('the scan page greets the member', async ({ page }) => {
  await openAsMember(page, '/app/scan')
  await expect(page.getByRole('heading', { name: 'Autorise la caméra' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lancer la caméra' })).toBeVisible()
})

test('the app says that there is no network, then opens once it is back', async ({ page }) => {
  await withoutNetwork(page)
  await openAsMember(page, '/app/collection')
  await expect(page.getByRole('heading', { name: 'Pas de réseau' })).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
})

test('only a change of screen moves, each in its own way', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (options) => {
      const [move] = typeof options === 'object' ? [...(options.types ?? [])] : []
      const { dataset } = document.documentElement
      dataset['moves'] = `${dataset['moves'] ?? ''} ${move ?? 'unnamed'}`.trim()
      return start(options)
    }
  })
  await openAsMember(page, '/app/collection')
  const moves = page.locator('html')
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await page.getByRole('button', { name: 'Trier et filtrer' }).click()
  await page.getByText('Liste', { exact: true }).click()
  await expect(page).toHaveURL(/layout=list/)
  await page.getByRole('button', { name: 'Fermer' }).click()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(moves).not.toHaveAttribute('data-moves')
  await page.locator('a[href*="/app/collection/"]').first().click()
  await expect(moves).toHaveAttribute('data-moves', 'forward')
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(moves).toHaveAttribute('data-moves', 'forward back')
  await page.getByRole('link', { name: 'Profil' }).click()
  await expect(moves).toHaveAttribute('data-moves', 'forward back tab')
  await page.getByRole('link', { name: 'Scanner' }).click()
  await expect(moves).toHaveAttribute('data-moves', 'forward back tab rise')
  expect(errors).toEqual([])
})

test('an unknown route offers a way back', async ({ page }) => {
  await openAsVisitor(page, '/nowhere/else')
  await expect(page.getByRole('heading', { name: 'Cette page s’est évaporée' })).toBeVisible()
  await page.getByRole('link', { name: 'Retour à l’accueil' }).click()
  await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
})

test('an invited person goes from the link to a new profile', async ({ page }) => {
  await page.route(/\/api\/me$/, (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ json: PROFILE })
      : route.fulfill({ status: 401, json: {} }),
  )
  await page.route(/\/api\/auth\/codes$/, (route) =>
    route.fulfill({ status: 202, json: { membersOnly: false } }),
  )
  await page.route(/\/api\/auth\/sessions$/, (route) =>
    route.fulfill({ json: { profileNeeded: true } }),
  )
  await answerCollection(page)
  await page.goto('/?invitation=secret')
  await expect(page).toHaveURL('/')
  await page.getByRole('link', { name: 'Recevoir un code par email' }).click()
  await page.getByLabel('Email').fill('prenom@exemple.fr')
  await page.getByRole('button', { name: 'Recevoir le code' }).click()
  await expect(page.getByRole('heading', { name: 'Vérifie tes emails' })).toBeVisible()
  await page.reload()
  await page.getByLabel('Code à 6 chiffres').pressSequentially('123456')
  await page.getByLabel('Pseudo').fill('Adrien')
  await page.getByText('J’ai 18 ans ou plus').click()
  await expect(page.getByRole('checkbox')).toBeChecked()
  await page.getByRole('radio', { name: 'Verte' }).check()
  await page.getByRole('button', { name: 'Créer mon profil' }).click()
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
})

test('a member comes back from Google to the collection', async ({ page }) => {
  let isSignedIn = false
  await page.route(/\/api\/me$/, (route) =>
    isSignedIn ? route.fulfill({ json: PROFILE }) : route.fulfill({ status: 401, json: {} }),
  )
  await page.route(/\/api\/auth\/google\?/, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<script>location.replace("/app/sign-in/google?code=received")</script>',
    }),
  )
  await page.route(/\/api\/auth\/google\/sessions$/, (route) => {
    isSignedIn = true
    return route.fulfill({ json: { profileNeeded: false } })
  })
  await answerCollection(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'Continuer avec Google' }).click()
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await expect(page).toHaveURL('/app/collection')
})

test('the design page renders both themes without any console error', async ({ page }) => {
  const errors = collectConsoleErrors(page)
  await openAsMember(page, '/design')
  await expect(page.getByRole('heading', { name: 'Clair' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sombre' })).toBeVisible()
  expect(errors).toEqual([])
})

test('a touch leaves no color of the browser over a button, a link or a choice', async ({
  page,
}) => {
  await page.goto('/design')
  await expect(page.getByRole('heading', { name: 'Clair' })).toBeVisible()
  const colors = await page
    .locator('button, a, label, input')
    .evaluateAll((touched) =>
      touched.map((element) =>
        getComputedStyle(element).getPropertyValue('-webkit-tap-highlight-color'),
      ),
    )
  expect([...new Set(colors)]).toEqual(['rgba(0, 0, 0, 0)'])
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

test('a finger slides along the stars by halves, and gives the rating back when the page scrolls', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Only Chromium takes a finger that moves.')
  await page.goto('/design')
  const slider = page.getByRole('slider', { name: 'Ta note' }).first()
  await slider.scrollIntoViewIfNeeded()
  const row = await slider.boundingBox()
  if (row === null) throw new Error('The stars are not shown.')
  const session = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', stars = 0, down = 0) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd'
          ? []
          : [{ x: row.x + (stars / 5) * row.width, y: row.y + row.height / 2 + down }],
    })

  await touch('touchStart', 0.5)
  for (const stars of [1, 2, 3, 4, 4.3]) await touch('touchMove', stars)
  await expect(slider).toHaveValue('3.5')
  await touch('touchEnd')
  await expect(slider).toHaveValue('4.5')

  await touch('touchStart', 1.5)
  for (const down of [-10, -30, -60, -90]) await touch('touchMove', 1.5, down)
  await touch('touchEnd')
  await expect(slider).toHaveValue('4.5')
  await expect.poll(() => page.evaluate(() => window.scrollY)).not.toBe(0)
})

test('a sheet opens, closes on the scrim and gives the focus back', async ({ page }) => {
  await page.goto('/design')
  const opener = page.getByRole('button', { name: 'Ouvrir la feuille' }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: "C'est laquelle ?" })).toBeVisible()
  await expect(page.getByRole('heading', { name: "C'est laquelle ?" })).toBeFocused()
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
  await page.mouse.click(20, 20)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'visible')
})

test('a sheet slides away on Escape, still above the page', async ({ page }) => {
  await page.goto('/design')
  const opener = page.getByRole('button', { name: 'Ouvrir la feuille' }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const sheet = page.locator('dialog:modal')
  await expect(sheet).toHaveCount(1)
  await page.addStyleTag({ content: ':root { --duration-sheet-exit: 2s !important }' })
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveAttribute('inert')
  await expect(sheet).toHaveCount(0)
  await expect(opener).toBeFocused()
})

test('the collection keeps its view and its place after a beer page', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await page.getByRole('button', { name: 'Trier et filtrer' }).click()
  await page.getByText('Liste', { exact: true }).click()
  await page.getByRole('combobox', { name: 'Trier par' }).selectOption('Nom, de A à Z')
  await page.getByRole('button', { name: 'Fermer' }).click()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page
    .getByRole('link', { name: /^Sornette,/ })
    .evaluate((link) => link.scrollIntoView({ block: 'center' }))
  const place = await page.evaluate(() => window.scrollY)
  expect(place).toBeGreaterThan(0)
  await page.getByRole('link', { name: /^Sornette,/ }).click()
  await expect(page.getByRole('heading', { name: 'Sornette', exact: true })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page).toHaveURL('/app/collection?layout=list&order=name')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(place)
})

test('the header of the collection leaves with the page, and comes back on the way up', async ({
  page,
}) => {
  await openAsMember(page, '/app/collection')
  const count = page.getByRole('heading', { name: '19 bières' })
  const filter = page.getByRole('button', { name: 'Trier et filtrer' })
  await expect(count).toBeInViewport()
  await page.evaluate(() => window.scrollTo(0, 500))
  await expect(count).not.toBeInViewport()
  await expect(filter).not.toBeInViewport()
  await page.evaluate(() => window.scrollBy(0, -60))
  await expect(count).toBeInViewport({ ratio: 1 })
  await expect(filter).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})

test('all the piles show your own one, however far it is', async ({ page }) => {
  await answerMember(page)
  await page.goto('/app/friends')
  const mine = page.getByRole('link', { name: 'Toi, 30 bières' })
  await expect(mine).toBeVisible()
  await page.getByRole('button', { name: 'Voir toutes les piles' }).click()
  await expect(mine).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('a falling cap leaves the taps to the buttons that it crosses', async ({ page }) => {
  await answerMember(page)
  await page.goto('/app/friends')
  const button = page.getByRole('button', { name: 'Voir toutes les piles' })
  await expect(button).toBeVisible()
  const hiddenAt = await button.evaluate((target) => {
    const falls = document.getAnimations().filter(({ effect }) => effect?.getTiming().delay)
    const { x, y, width, height } = target.getBoundingClientRect()
    falls.forEach((fall) => fall.pause())
    const moments = Array.from({ length: 100 }, (_, step) => step * 20)
    const hidden = moments.filter((moment) => {
      falls.forEach((fall) => (fall.currentTime = moment))
      return !target.contains(document.elementFromPoint(x + width / 2, y + height / 2))
    })
    return { falls: falls.length, hidden }
  })
  expect(hiddenAt.falls).toBeGreaterThan(0)
  expect(hiddenAt.hidden).toEqual([])
})

test('the podium puts the first one between the two others', async ({ page }) => {
  await openAsMember(page, '/app/friends')
  const places = page.getByRole('list', { name: 'Podium' }).getByRole('listitem')
  await expect(places).toHaveCount(3)
  const [first, second, third] = await places.evaluateAll((all) =>
    all.map((place) => place.getBoundingClientRect().left),
  )
  expect(second).toBeLessThan(first ?? 0)
  expect(first).toBeLessThan(third ?? 0)
})

test('the whole leaderboard opens where I am on the page', async ({ page }) => {
  await openAsMember(page, '/app/friends')
  const wholeLeaderboard = page.getByRole('button', { name: 'Voir tout le classement' })
  await wholeLeaderboard.evaluate((button) => button.scrollIntoView({ block: 'center' }))
  const lastBeforeTheGap = page.getByRole('link', { name: 'Membre6' })
  const heightOnScreen = () =>
    lastBeforeTheGap.evaluate((place) => place.getBoundingClientRect().top)
  const before = await heightOnScreen()
  await wholeLeaderboard.click()
  await expect(page.getByRole('link', { name: 'Membre7' })).toBeFocused()
  expect(Math.abs((await heightOnScreen()) - before)).toBeLessThan(2)
})

test('the rule of the leaderboard stays in front of the piles', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await page.goto('/app/friends')
  await page.getByRole('button', { name: 'Voir toutes les piles' }).click()
  await page.getByRole('button', { name: 'En savoir plus : Classement' }).click()
  const rule = page.getByText('Chaque bière compte une seule fois, même si tu la rescannes.')
  await expect
    .poll(() =>
      rule.evaluate((bubble) => {
        const { left, bottom, width } = bubble.getBoundingClientRect()
        return [0.1, 0.5, 0.9].every(
          (across) => document.elementFromPoint(left + width * across, bottom - 6) === bubble,
        )
      }),
    )
    .toBe(true)
})

test('a page opened by its address starts at the top', async ({ page }) => {
  await openAsMember(page, '/app/collection')
  await page
    .getByRole('link', { name: /^Sornette,/ })
    .evaluate((link) => link.scrollIntoView({ block: 'center' }))
  await openAsMember(page, '/app/collection/pipeau')
  await expect(page.getByRole('heading', { name: 'Pipeau' })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('a filter narrows the collection, and a rating given on the page shows on the card', async ({
  page,
}) => {
  await openAsMember(page, '/app/collection')
  await page.getByRole('button', { name: 'Trier et filtrer' }).click()
  await page.getByRole('button', { name: 'Pas notées' }).click()
  await page.getByRole('button', { name: 'Voir 1 bière' }).click()
  await page.getByRole('link', { name: /^Pipeau/ }).click()
  await page.locator('[data-star="4"]').click()
  await page.getByRole('link', { name: 'Collection' }).click()
  await expect(
    page.getByRole('link', { name: 'Pipeau, Ambrée, note 4 sur 5, 1 format' }),
  ).toBeVisible()
})

test('a member finds a friend, follows them, and sees them in the leaderboard', async ({
  page,
}) => {
  let followed = false
  const lucas = () => ({
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    beerCount: 41,
    followed,
  })
  await page.route(/\/api\/me$/, (route) => route.fulfill({ json: PROFILE }))
  await page.route(/\/api\/me\/followers$/, (route) => route.fulfill({ json: [] }))
  await page.route(/\/api\/members\?username=luc$/, (route) => route.fulfill({ json: [lucas()] }))
  await page.route(/\/api\/me\/leaderboard$/, (route) =>
    route.fulfill({
      json: [...(followed ? [pile('Lucas', false, 41)] : []), pile('Adrien', true, 5)],
    }),
  )
  await page.route(/\/api\/me\/following\/Lucas$/, (route) => {
    followed = route.request().method() === 'PUT'
    return route.fulfill({ status: 204 })
  })
  await page.goto('/app/friends')
  await page.getByRole('link', { name: 'Chercher' }).click()
  await page.getByRole('searchbox').fill('luc')
  await page.getByRole('button', { name: 'Suivre Lucas' }).click()
  await expect(page.getByRole('button', { name: 'Ne plus suivre Lucas' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('link', { name: 'Lucas, 41 bières' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Toi, 5 bières' })).toBeVisible()
})

test.describe('on an English phone', () => {
  test.use({ locale: 'en-GB' })

  test('the scan page speaks English', async ({ page }) => {
    await openAsMember(page, '/app/scan')
    await expect(page.getByRole('heading', { name: 'Allow the camera' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test('the settings remember that the phone offered to install the app', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('load', () => {
      const offer = new Event('beforeinstallprompt', { cancelable: true })
      dispatchEvent(Object.assign(offer, { prompt: () => Promise.resolve() }))
    })
  })
  await openAsMember(page, '/app/collection')
  await page.getByRole('link', { name: 'Profil' }).click()
  await page.getByRole('button', { name: 'Réglages' }).click()
  await page.getByRole('button', { name: 'Installer l’appli' }).click()
  await expect(page.getByRole('button', { name: 'Installer', exact: true })).toBeVisible()
})

test('the app opens again in the language chosen in the settings', async ({ page }) => {
  await openAsMember(page, '/app/settings')
  await page.getByRole('button', { name: 'Langue' }).click()
  await page.getByRole('radio', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Language' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
