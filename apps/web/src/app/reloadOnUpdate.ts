type BrowserParts = {
  readonly serviceWorker?: EventTarget & Pick<ServiceWorkerContainer, 'controller'>
  readonly userActivation?: Pick<UserActivation, 'hasBeenActive'>
}

type OpenApp = {
  readonly onPageChange: (listener: (isBroken: boolean) => void) => void
  readonly isBusy: () => boolean
  readonly reload: () => void
}

export function reloadOnUpdate(
  { serviceWorker, userActivation }: BrowserParts,
  { onPageChange, isBusy, reload }: OpenApp,
) {
  if (!serviceWorker) return
  let hasVersion = serviceWorker.controller !== null
  let isOutdated = false
  serviceWorker.addEventListener('controllerchange', () => {
    isOutdated = hasVersion
    hasVersion = true
    if (isOutdated && userActivation?.hasBeenActive === false) reload()
  })
  onPageChange((isBroken) => {
    if (isOutdated && (isBroken || !isBusy())) reload()
  })
}
