import { cacheNames, clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, PrecacheController, PrecacheRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { downloadTogether } from './app/downloadTogether'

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

registerRoute(new PrecacheRoute(precache))
registerRoute(
  new NavigationRoute(precache.createHandlerBoundToURL('index.html'), {
    denylist: [/^\/api(?:\/|$)/],
  }),
)
