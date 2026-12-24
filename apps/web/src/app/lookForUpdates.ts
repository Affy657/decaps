type Page = EventTarget & Pick<Document, 'visibilityState'>
type Versions = Pick<ServiceWorkerContainer, 'getRegistration'>

export function lookForUpdates(page: Page, versions: Versions | undefined) {
  page.addEventListener('visibilitychange', () => {
    if (page.visibilityState !== 'visible') return
    versions
      ?.getRegistration()
      .then((registration) => registration?.update())
      .catch(() => undefined)
  })
}
