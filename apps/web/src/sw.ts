import { cacheNames, clientsClaim } from 'workbox-core'
import { ExpirationPlugin } from 'workbox-expiration'
import { cleanupOutdatedCaches, PrecacheController, PrecacheRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'
import { downloadTogether } from './app/downloadTogether'
import { countNew, openNotification, showCountOnIcon, showNotification } from './app/notifications'
import { CATALOG_PHOTOS, MEMBER_PHOTOS, photoCacheOf } from './shared/api/phoneCaches'

const WEEK_SECONDS = 7 * 24 * 60 * 60

declare const self: ServiceWorkerGlobalScope

// oxlint-disable-next-line no-underscore-dangle
const files = self.__WB_MANIFEST
const namedByContent = files.flatMap((file) =>
  typeof file === 'object' && file.revision === null ? [file.url] : [],
)
const precache = new PrecacheController()
precache.addToCacheList([...files])

async function install(event: ExtendableEvent) {
  await downloadTogether(await caches.open(cacheNames.precache), namedByContent)
  await precache.install(event)
}

void self.skipWaiting()
clientsClaim()
cleanupOutdatedCaches()

self.addEventListener('install', (event) => event.waitUntil(install(event)))
self.addEventListener('activate', (event) => event.waitUntil(precache.activate(event)))

self.addEventListener('push', (event) => {
  if (event.data !== null) {
    const message: unknown = event.data.json()
    event.waitUntil(
      Promise.all([
        showNotification(self.registration, message),
        showCountOnIcon(self.navigator, countNew(message)),
      ]),
    )
  }
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(openNotification(self.clients, String(event.notification.data)))
})

function keepPhotos(cacheName: string, limits: ConstructorParameters<typeof ExpirationPlugin>[0]) {
  const expiration = new ExpirationPlugin({ ...limits, purgeOnQuotaError: true })
  registerRoute(
    ({ url, sameOrigin }) => sameOrigin && photoCacheOf(url) === cacheName,
    // @ts-expect-error Workbox declares its optional callbacks as undefined.
    new CacheFirst({ cacheName, plugins: [expiration] }),
  )
}

registerRoute(new PrecacheRoute(precache))
keepPhotos(CATALOG_PHOTOS, { maxEntries: 1000 })
keepPhotos(MEMBER_PHOTOS, { maxEntries: 300, maxAgeSeconds: WEEK_SECONDS })
registerRoute(
  new NavigationRoute(precache.createHandlerBoundToURL('index.html'), {
    denylist: [/^\/api(?:\/|$)/, /^\/old-phone\.html$/],
  }),
)
