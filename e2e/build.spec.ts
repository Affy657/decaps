import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page, type Response } from '@playwright/test'
import { openAsMember, openAsVisitor } from './account'
import { openAsAdmin } from './admin'
import { showToCamera } from './camera'
import { collectConsoleErrors } from './console'

type ManifestIcon = { src: string; sizes: string; purpose?: string }

const HEAVIEST_FIRST_LOAD = 200_000
const AFTER_RETRIES_MS = 15_000
const MOST_KEPT_FILES = 150
const ICON_OF_THE_COLLECTION = 'sliders-horizontal'
const ICON_OF_THE_TASTES = 'candy'
const PUBLIC_ADDRESS: string = JSON.parse(
  readFileSync('apps/api/src/Decaps.Api/appsettings.json', 'utf8'),
).App.PublicUrl
const MAIN_SCRIPT = /\/assets\/index-[^/]+\.js$/
const REQUIRED_ICON_SIZES = ['192x192', '512x512']

async function openManifest(page: Page): Promise<{ icons: ManifestIcon[]; theme_color: string }> {
  await openAsVisitor(page, '/')
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href')
  if (manifestUrl === null) throw new Error('The page has no manifest.')
  return (await page.request.get(manifestUrl)).json()
}

async function loseNetworkOnceKept(page: Page): Promise<void> {
  await openAsMember(page, '/app/friends')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.context().setOffline(true)
}

test('the build serves the home with no console error but the refusal of a visitor', async ({
  page,
}) => {
  const errors = collectConsoleErrors(page)
  await openAsVisitor(page, '/')
  await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
  expect(errors.filter((error) => !error.includes('401'))).toEqual([])
})

test('the invitation link shows a picture and a text in a conversation', async ({ page }) => {
  await openAsVisitor(page, '/?invitation=secret')
  const contentOf = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content')

  expect(await contentOf('og:title')).toBe("Décaps'")
  const description = (await contentOf('og:description')) ?? ''
  await expect(page.getByText(description, { exact: true })).toBeVisible()
  expect(await contentOf('description')).toBe(description)
  expect(await contentOf('twitter:card')).toBe('summary_large_image')

  const picture = new URL((await contentOf('og:image')) ?? '')
  expect(picture.origin).toBe(PUBLIC_ADDRESS)
  const answer = await page.request.get(picture.pathname)
  expect(answer.headers()['content-type']).toBe('image/jpeg')
})

test('the site runs no script that it does not ship', async ({ page }) => {
  await openAsVisitor(page, '/')
  const ran = await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'document.title = "Injected"'
    document.head.append(script)
    return document.title === 'Injected'
  })
  expect(ran).toBe(false)
})

test('the build leaves out the component gallery', async ({ page }) => {
  await page.route(/\/api\/me$/, (route) => route.fulfill({ status: 401, json: {} }))
  await page.route(/\/api\/profiles\/design$/, (route) =>
    route.fulfill({ status: 404, json: { code: 'unknownMember' } }),
  )
  await page.goto('/design')
  await expect(page.getByRole('heading', { name: 'Ce membre n’existe pas' })).toBeVisible()
})

test('the build leaves out the test cases, even for the admin', async ({ page }) => {
  await openAsAdmin(page, '/app/admin/reviews')
  await page.waitForLoadState('networkidle')
  await expect(page.getByRole('button', { name: 'Tester un cas' })).toHaveCount(0)
  const worker = await (await page.request.get('/sw.js')).text()
  expect(worker).toContain('BeerPage')
  expect(worker).not.toMatch(/TestButton|SimulationSheet/)
})

test('the build registers its service worker', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await openAsVisitor(page, '/')
  const scope = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    return registration.scope
  })
  expect(scope).toBe(new URL('/', page.url()).href)
})

test('a new version comes in few files, which a phone downloads three at a time', async ({
  page,
}) => {
  const worker = await (await page.request.get('/sw.js')).text()
  const files = worker.match(/"?revision"?:/g) ?? []
  expect(files.length).toBeGreaterThan(0)
  expect(files.length).toBeLessThanOrEqual(MOST_KEPT_FILES)
})

test('the app opens without a network once it is on the phone', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await loseNetworkOnceKept(page)
  await page.goto('/app/profile')
  await expect(page.getByRole('heading', { name: 'Pas de réseau' })).toBeVisible()
})

test('the collection opens without a network once it was read, and goes away with the member', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await openAsMember(page, '/app/collection')
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.goto('/app')
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
  await expect(page.getByText(/^De mémoire/)).toBeVisible()
  await page.getByRole('link', { name: /^La Factice Blonde/ }).click()
  await expect(page.getByRole('heading', { name: 'La Factice Blonde' })).toBeVisible()
  await context.setOffline(false)
  await page.goto('/app/settings')
  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page).toHaveURL('/')
  const copies = await page.evaluate(() =>
    Object.keys(localStorage).filter((name) => name.endsWith('-copy')),
  )
  expect(copies).toEqual([])
})

test.describe('on a phone that keeps its data, unlike a private window of WebKit', () => {
  const onPhone = test.extend<{ page: Page }>({
    page: async ({ playwright, browserName, baseURL, locale, viewport }, provide, testInfo) => {
      const phone = await playwright[browserName].launchPersistentContext(
        testInfo.outputPath('phone'),
        { baseURL, locale, viewport, serviceWorkers: 'block' },
      )
      await provide(await phone.newPage())
      await phone.close()
    },
  })

  onPhone(
    'the screens already seen show when the server does not answer, and go away with the member',
    async ({ page }) => {
      const addressesKept = () =>
        page.evaluate(async () =>
          (await (await caches.open('member-answers')).keys()).map(({ url }) => url).join(),
        )
      await openAsMember(page, '/app/friends')
      await expect(page.getByRole('link', { name: /^Membre0/ })).toBeVisible()
      await expect.poll(addressesKept).toContain('leaderboard')
      const silence = /^https?:\/\/[^/]+\/api\//
      await page.route(silence, (route) => route.abort())
      await page.reload()
      await expect(page.getByText(/^De mémoire/)).toBeVisible({ timeout: AFTER_RETRIES_MS })
      await expect(page.getByRole('link', { name: /^Membre0/ })).toBeVisible()
      await page.unroute(silence)
      await page.route(/\/api\/auth\/sessions$/, (route) => route.fulfill({ status: 204 }))
      await page.getByRole('button', { name: 'Réessayer' }).click()
      await expect(page.getByText(/^De mémoire/)).toBeHidden()
      await page.goto('/app/settings')
      await page.getByRole('button', { name: 'Se déconnecter' }).click()
      await expect(page).toHaveURL('/')
      expect(await addressesKept()).toBe('')
    },
  )
})

test('the photos already seen show without a network, and those of the members leave with them', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await openAsMember(page, '/app')
  await page.evaluate(() => navigator.serviceWorker.ready)
  let isOnline = true
  await context.route(/\/api\/(?:profile-)?photos\//, (route) =>
    isOnline
      ? route.fulfill({ path: 'apps/web/public/icon-192.png', contentType: 'image/png' })
      : route.abort(),
  )
  const isShown = (address: string) =>
    page.evaluate(async (source) => {
      const photo = new Image()
      photo.src = source
      return photo.decode().then(
        () => true,
        () => false,
      )
    }, address)
  const catalog = '/api/photos/0a1b/list'
  const member = '/api/profile-photos/0a1b'
  expect(await isShown(catalog)).toBe(true)
  expect(await isShown(member)).toBe(true)
  isOnline = false
  await page.reload()
  expect(await isShown(catalog)).toBe(true)
  expect(await isShown(member)).toBe(true)
  await page.goto('/app/settings')
  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page).toHaveURL('/')
  expect(await page.evaluate(() => caches.keys())).toContain('catalog-photos')
  expect(await page.evaluate(() => caches.has('member-photos'))).toBe(false)
})

test('the game opens without a network, even for the first time', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers on Chromium only')
  await loseNetworkOnceKept(page)
  await page.goto('/app/collection')
  await page.getByRole('button', { name: 'Jouer en attendant' }).click()
  await expect(page.getByRole('heading', { name: 'Attrape la bonne' })).toBeVisible()
  const board = page.getByText('Des capsules tombent sur ta pile')
  await board.click()
  await expect(page.getByRole('heading', { name: 'Attrape la bonne' })).toBeHidden()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Attrape la bonne' })).toBeVisible()
  await context.setOffline(false)
  await page.getByRole('button', { name: 'Le réseau est revenu' }).click()
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
})

test('a version that arrives while a member uses the app shows once they leave it, at the top of a page', async ({
  page,
}) => {
  await openAsMember(page, '/app/collection')
  await page.getByRole('heading', { level: 1 }).click()
  await page.evaluate(() => {
    document.documentElement.dataset.version = 'old'
    for (let version = 0; version < 2; version += 1) {
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))
    }
  })
  await expect(page.locator('html[data-version="old"]')).toBeAttached()
  await page.evaluate(() => {
    window.scrollTo(0, 300)
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('html[data-version="old"]')).toBeAttached()
  await page.evaluate(() => {
    window.scrollTo(0, 0)
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('html[data-version="old"]')).not.toBeAttached()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('the manifest offers icons that exist, at the size they announce', async ({ page }) => {
  const { icons } = await openManifest(page)
  expect(icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(REQUIRED_ICON_SIZES))
  const sizes = await page.evaluate(
    (sources) =>
      Promise.all(
        sources.map(async (source) => {
          const image = new Image()
          image.src = source
          await image.decode()
          return `${image.naturalWidth}x${image.naturalHeight}`
        }),
      ),
    icons.map((icon) => icon.src),
  )
  expect(sizes).toEqual(icons.map((icon) => icon.sizes))
})

test('the bar of the phone below the app continues the bottom bar', async ({ page }) => {
  const { theme_color: phoneBar } = await openManifest(page)
  await openAsMember(page, '/app/profile')
  const color = await page
    .getByRole('navigation', { name: 'Navigation' })
    .evaluate((bar) => getComputedStyle(bar).backgroundColor)
  expect(phoneBar).toBe('#ffffff')
  expect(color).toBe('rgb(255, 255, 255)')
})

test('the camera keeps its dark colors once built, not only in development', async ({ page }) => {
  await showToCamera(page, 'not a beer', { format: 'QRCode' })
  await openAsMember(page, '/app/scan')
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
  await expect(
    page.locator('[data-own-scheme]').getByRole('button', { name: 'Taper le code' }),
  ).toHaveCSS('background-color', 'rgb(255, 233, 194)')
})

test('the app opens on an iPhone that stayed on iOS 16.4', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(AbortSignal, 'any')
    const supports = CSS.supports.bind(CSS)
    CSS.supports = (property: string, value?: string) => {
      if (`${property} ${value}`.includes('light-dark')) return false
      return value === undefined ? supports(property) : supports(property, value)
    }
  })
  await openAsMember(page, '/app/collection')
  await expect(page.getByRole('heading', { name: '19 bières' })).toBeVisible()
})

test('only the icons that a phone crops fill their square', async ({ page }) => {
  const { icons } = await openManifest(page)
  const cornerOpacity = (source: string) =>
    page.evaluate(async (address) => {
      const image = new Image()
      image.src = address
      await image.decode()
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('The browser draws no canvas.')
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, 1, 1).data[3]
    }, source)
  expect(icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
  const opacities = await Promise.all(icons.map((icon) => cornerOpacity(icon.src)))
  expect(opacities).toEqual(icons.map((icon) => (icon.purpose === 'maskable' ? 255 : 0)))
  expect(await cornerOpacity('/apple-touch-icon.png')).toBe(255)
})

for (const { locale, title, retry } of [
  { locale: 'fr-FR', title: 'Ton téléphone a du retard', retry: 'Réessayer' },
  { locale: 'en-GB', title: 'Your phone is running late', retry: 'Try again' },
]) {
  test.describe(`on a phone too old for the app, in ${locale}`, () => {
    test.use({ locale, serviceWorkers: 'block' })

    test('says which version it needs, then opens the app once it is updated', async ({ page }) => {
      await page.addInitScript(() => {
        if (sessionStorage.getItem('updated') === null) CSS.supports = () => false
      })
      await openAsVisitor(page, '/app')
      await expect(page).toHaveURL(/\/old-phone\.html/)
      await expect(page.getByRole('heading')).toHaveText(title)
      await expect(page.getByText(/iOS 16\.4.*Chrome 111/).filter({ visible: true })).toBeVisible()
      await page.evaluate(() => sessionStorage.setItem('updated', 'yes'))
      await page.getByRole('link', { name: retry }).click()
      await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
    })
  })
}

test.describe('before its own code arrives', () => {
  test.use({ serviceWorkers: 'block' })

  test('a first visit that loses the texts offers to load the page again', async ({ page }) => {
    await page.route(/\/assets\/fr-[^/]+\.js$/, (route) => route.abort())
    await openAsVisitor(page, '/')
    await expect(page.getByRole('alert')).toContainText('On a tout renversé')
    await page.unroute(/\/assets\/fr-[^/]+\.js$/)
    await page.getByRole('button', { name: 'Recharger' }).click()
    await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
  })

  test('a first visit that loses the code of the app loads the page again by itself', async ({
    page,
  }) => {
    await page.route(MAIN_SCRIPT, (route) => route.abort(), { times: 1 })
    await openAsVisitor(page, '/?invitation=secret')
    await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
  })

  test('the app wakes the server', async ({ page }) => {
    await page.route(MAIN_SCRIPT, (route) => route.abort())
    const waking = page.waitForRequest(/\/api\/health\/ready$/)
    await openAsVisitor(page, '/')
    expect((await waking).method()).toBe('GET')
  })

  for (const { phone, chosen, expected } of [
    { phone: 'fr-FR', chosen: null, expected: 'fr' },
    { phone: 'en-GB', chosen: null, expected: 'en' },
    { phone: 'es-ES', chosen: null, expected: 'en' },
    { phone: 'fr-FR', chosen: 'en', expected: 'en' },
  ]) {
    test.describe(`on a phone in ${phone}, with ${chosen ?? 'no language'} chosen`, () => {
      test.use({ locale: phone })

      test(`the app asks for its texts, in ${expected}`, async ({ page }) => {
        await page.addInitScript((language) => {
          if (language !== null) localStorage.setItem('language', language)
        }, chosen)
        await page.route(MAIN_SCRIPT, (route) => route.abort())
        const texts = page.waitForRequest(/\/(?:fr|en)-[^/]+\.js$/)
        await openAsVisitor(page, '/')
        expect((await texts).url()).toMatch(new RegExp(`/${expected}-[^/]+\\.js$`))
      })
    })
  }
})

test('the first load only fetches the texts of the phone', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (request) => scripts.push(new URL(request.url()).pathname))
  await openAsVisitor(page, '/')
  await expect(page.getByRole('heading', { name: "Décaps'" })).toBeVisible()
  expect(scripts.filter((path) => /\/fr-[^/]+\.js$/.test(path))).toHaveLength(1)
  expect(scripts.filter((path) => /\/en-[^/]+\.js$/.test(path))).toEqual([])
})

test.describe('without the service worker, which would bring the app back', () => {
  test.use({ serviceWorkers: 'block' })

  for (const { person, open } of [
    { person: 'visitor', open: (page: Page) => openAsVisitor(page, '/') },
    { person: 'member', open: (page: Page) => openAsMember(page, '/app/collection') },
  ]) {
    test(`the first load of a ${person} stays light`, async ({ page }) => {
      const scripts: Response[] = []
      page.on('response', (response) => {
        if (response.request().resourceType() === 'script') scripts.push(response)
      })
      await open(page)
      await page.waitForLoadState('networkidle')
      const weights = await Promise.all(
        scripts.map(async (script) => gzipSync(await script.body()).length),
      )
      const total = weights.reduce((sum, weight) => sum + weight, 0)
      expect(scripts.length).toBeGreaterThan(0)
      expect(total).toBeLessThanOrEqual(HEAVIEST_FIRST_LOAD)
    })
  }

  test('the icons of the other screens wait for them', async ({ page }) => {
    const scripts: Response[] = []
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.push(response)
    })
    await openAsMember(page, '/app/collection')
    await page.waitForLoadState('networkidle')
    const code = (await Promise.all(scripts.map((script) => script.text()))).join('')
    expect(code.includes(ICON_OF_THE_COLLECTION)).toBe(true)
    expect(code.includes(ICON_OF_THE_TASTES)).toBe(false)
  })

  test('what only the other screens use waits for them', async ({ page }) => {
    const later: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('Later-')) later.push(request.url())
    })
    await openAsMember(page, '/app/collection')
    await page.waitForLoadState('networkidle')
    expect(later).toEqual([])
    await page.getByRole('link', { name: 'Amis' }).click()
    await expect.poll(() => later).not.toEqual([])
  })

  for (const { phone, chosen, background } of [
    { phone: 'light', chosen: 'dark', background: 'rgb(69, 32, 15)' },
    { phone: 'dark', chosen: 'light', background: 'rgb(255, 203, 36)' },
  ] as const) {
    test(`the ${chosen} theme chosen on a ${phone} phone shows before the app starts`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: phone })
      await openAsMember(page, '/app/settings')
      await page.getByRole('button', { name: 'Thème' }).click()
      await page.getByRole('radio', { name: chosen === 'dark' ? 'Sombre' : 'Clair' }).click()
      await expect(page.locator('html')).toHaveCSS('background-color', background)
      await page.route(/\/assets\/.+\.js$/, (route) => route.abort())
      await page.reload()
      await expect(page.locator('html')).toHaveCSS('background-color', background)
      await expect(page.locator(`meta[data-bar="${chosen}"]`)).toHaveAttribute('media', 'all')
      await expect(page.locator(`meta[data-bar="${phone}"]`)).toHaveAttribute('media', 'not all')
      await expect(page.locator('#root')).toBeEmpty()
    })
  }
})

test('a member takes their data away in a file', async ({ page }) => {
  await openAsMember(page, '/app/settings/data')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Télécharger' }).click(),
  ])
  expect(file.suggestedFilename()).toMatch(/^decaps-\d{4}-\d{2}-\d{2}\.xlsx$/)
  const content = readFileSync(await file.path())
  expect(content.subarray(0, 2).toString()).toBe('PK')
})
