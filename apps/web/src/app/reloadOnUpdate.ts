type BrowserParts = {
  readonly serviceWorker?: EventTarget & Pick<ServiceWorkerContainer, 'controller'>
  readonly userActivation?: Pick<UserActivation, 'hasBeenActive'>
}

export function reloadOnUpdate(
  { serviceWorker, userActivation }: BrowserParts,
  reload: () => void,
) {
  if (!serviceWorker?.controller) return
  serviceWorker.addEventListener('controllerchange', () => {
    if (userActivation?.hasBeenActive === false) reload()
  })
}
