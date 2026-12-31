const LAST_WORK_MS = 1000

type Versions = EventTarget & Pick<ServiceWorkerContainer, 'controller'>

type OpenApp = {
  readonly onPageChange: (listener: (isBroken: boolean) => void) => void
  readonly isBusy: () => boolean
  readonly isResting: () => boolean
  readonly reload: () => void
}

export function reloadOnUpdate(
  versions: Versions | undefined,
  page: EventTarget,
  { onPageChange, isBusy, isResting, reload }: OpenApp,
) {
  if (!versions) return
  let hasVersion = versions.controller !== null
  let isOutdated = false
  let hasBeenTouched = false
  let isInUse = false

  const markInUse = () => {
    hasBeenTouched = true
    isInUse = true
  }
  const reloadUnlessInUse = () => {
    if (!isOutdated || isInUse) return
    if (!hasBeenTouched || (isResting() && !isBusy())) reload()
  }

  page.addEventListener('pointerdown', markInUse)
  page.addEventListener('keydown', markInUse)
  page.addEventListener('visibilitychange', () => {
    isInUse = false
    reloadUnlessInUse()
  })
  versions.addEventListener('controllerchange', () => {
    isOutdated = hasVersion
    hasVersion = true
    reloadUnlessInUse()
  })
  onPageChange((isBroken) => {
    if (!isOutdated) return
    if (isBroken) {
      reload()
      return
    }
    setTimeout(() => {
      if (!isBusy()) reload()
    }, LAST_WORK_MS)
  })
}
