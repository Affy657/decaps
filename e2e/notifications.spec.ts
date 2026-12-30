import { type BrowserContext, expect, type Page, test } from '@playwright/test'
import { CATALOG_BEER, openAsMember } from './account'

test.use({ channel: 'chromium' })

async function receiveNotification(
  page: Page,
  notification: object,
  count?: number,
): Promise<void> {
  await page.evaluate(() => navigator.serviceWorker.ready)
  const devTools = await page.context().newCDPSession(page)
  const registered = new Promise<string>((resolve) => {
    devTools.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => {
      for (const { registrationId } of registrations) resolve(registrationId)
    })
  })
  await devTools.send('ServiceWorker.enable')
  await devTools.send('ServiceWorker.deliverPushMessage', {
    origin: new URL(page.url()).origin,
    registrationId: await registered,
    data: JSON.stringify({ web_push: 8030, app_badge: count, notification }),
  })
}

const readShown = (page: Page) =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    const shown = await registration.getNotifications()
    return shown.map(({ title, tag, icon }) => ({ title, tag, icon: new URL(icon).pathname }))
  })

const tapNotification = (context: BrowserContext) =>
  context.serviceWorkers().at(0)?.evaluate(`
    self.registration.getNotifications().then(([notification]) => {
      self.dispatchEvent(new NotificationEvent('notificationclick', { notification }))
    })
  `)

test('a notification shows on the phone, then opens its page in the app', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['notifications'])
  await openAsMember(page, '/app/activity')
  await receiveNotification(page, {
    title: 'Lucas te suit',
    lang: 'fr',
    tag: 'follower-Lucas',
    navigate: 'https://decaps.example/app/members/Lucas',
  })
  await expect
    .poll(() => readShown(page))
    .toEqual([{ title: 'Lucas te suit', tag: 'follower-Lucas', icon: '/icon-192.png' }])

  await tapNotification(context)
  await expect(page).toHaveURL('/app/members/Lucas')
  await expect(page.getByRole('heading', { name: 'Lucas' })).toBeVisible()
  expect(await readShown(page)).toEqual([])
})

test('the icon of the app carries the number of new notifications until they are seen', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['notifications'])
  await page.addInitScript(() => {
    const numbers: number[] = []
    Object.assign(window, { numbers })
    navigator.setAppBadge = (count = 0) => {
      numbers.push(count)
      return Promise.resolve()
    }
  })
  await openAsMember(page, '/app/activity')
  let count = 2
  await page.route(/\/api\/me\/notifications\/new$/, (route) => route.fulfill({ json: { count } }))
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.serviceWorkers()[0]?.evaluate(`
    self.navigator.setAppBadge = (count) => {
      self.numberOnIcon = count
      return Promise.resolve()
    }
  `)
  await receiveNotification(
    page,
    {
      title: 'Lucas te suit',
      lang: 'fr',
      tag: 'follower-Lucas',
      navigate: 'https://decaps.example/app/members/Lucas',
    },
    2,
  )
  await expect.poll(() => readShown(page)).toHaveLength(1)
  expect(await context.serviceWorkers()[0]?.evaluate('self.numberOnIcon')).toBe(2)

  const comeBack = () => page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')))
  const lastNumber = () => page.evaluate(() => Reflect.get(window, 'numbers').at(-1))
  await comeBack()
  await expect.poll(lastNumber).toBe(2)
  expect(await readShown(page)).toHaveLength(1)
  count = 0
  await comeBack()
  await expect.poll(lastNumber).toBe(0)
  await expect.poll(() => readShown(page)).toEqual([])
})

test('a notification about the page already open shows what happened since', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['notifications'])
  await openAsMember(page, '/app/collection/la-factice-ambree')
  await expect(page.getByText('Zoé')).toBeVisible()
  const pagesSeen = await page.evaluate(() => history.length)
  await page.route(/\/api\/beers\/[^/]+$/, (route) =>
    route.fulfill({ json: { ...CATALOG_BEER, cheers: ['Théophraste'] } }),
  )
  await receiveNotification(page, {
    title: 'Théophraste a trinqué à ta découverte : La Factice Ambrée',
    lang: 'fr',
    tag: 'cheer-Théophraste',
    navigate: 'https://decaps.example/app/collection/la-factice-ambree',
  })
  await expect.poll(() => readShown(page)).toHaveLength(1)
  await tapNotification(context)
  await expect(page.getByText('Théophraste')).toBeVisible()
  expect(await page.evaluate(() => history.length)).toBe(pagesSeen)
})
