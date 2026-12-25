import { expect, type Page, test } from '@playwright/test'
import { openAsMember } from './account'

test.use({ channel: 'chromium' })

async function receiveNotification(page: Page, notification: object): Promise<void> {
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
    data: JSON.stringify({ web_push: 8030, notification }),
  })
}

test('a notification shows on the phone, then opens its page in the app', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['notifications'])
  await openAsMember(page, '/app/friends')
  await receiveNotification(page, {
    title: 'Lucas te suit',
    lang: 'fr',
    tag: 'follower-Lucas',
    navigate: 'https://decaps.example/app/members/Lucas',
  })
  const readShown = () =>
    page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      const shown = await registration.getNotifications()
      return shown.map(({ title, tag, icon }) => ({ title, tag, icon: new URL(icon).pathname }))
    })
  await expect
    .poll(readShown)
    .toEqual([{ title: 'Lucas te suit', tag: 'follower-Lucas', icon: '/icon-192.png' }])

  await context.serviceWorkers().at(0)?.evaluate(`
    self.registration.getNotifications().then(([notification]) => {
      self.dispatchEvent(new NotificationEvent('notificationclick', { notification }))
    })
  `)
  await expect(page).toHaveURL('/app/members/Lucas')
  await expect(page.getByRole('heading', { name: 'Lucas' })).toBeVisible()
  expect(await readShown()).toEqual([])
})
