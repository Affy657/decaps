import { describe, expect, it, vi } from 'vitest'
import { reloadOnUpdate } from './reloadOnUpdate'

const CONTROLLER = {} as ServiceWorker

type Opening = { readonly controller?: ServiceWorker | null }

function openPage({ controller = CONTROLLER }: Opening = {}) {
  const serviceWorker = Object.assign(new EventTarget(), { controller })
  const userActivation = { hasBeenActive: false }
  const reload = vi.fn()
  reloadOnUpdate({ serviceWorker, userActivation }, reload)
  return {
    reload,
    userActivation,
    receiveVersion: () => serviceWorker.dispatchEvent(new Event('controllerchange')),
  }
}

describe('reloadOnUpdate', () => {
  it('opens the new version on a page that nobody has touched yet', () => {
    const { reload, receiveVersion } = openPage()
    expect(reload).not.toHaveBeenCalled()
    receiveVersion()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('leaves a member who is already using the page alone', () => {
    const { reload, receiveVersion, userActivation } = openPage()
    userActivation.hasBeenActive = true
    receiveVersion()
    expect(reload).not.toHaveBeenCalled()
  })

  it('does not reload the very first visit, which already has the last version', () => {
    const { reload, receiveVersion } = openPage({ controller: null })
    receiveVersion()
    expect(reload).not.toHaveBeenCalled()
  })

  it('never interrupts a browser that cannot tell whether the page was touched', () => {
    const serviceWorker = Object.assign(new EventTarget(), { controller: CONTROLLER })
    const reload = vi.fn()
    reloadOnUpdate({ serviceWorker }, reload)
    serviceWorker.dispatchEvent(new Event('controllerchange'))
    expect(reload).not.toHaveBeenCalled()
  })

  it('does nothing in a browser without service workers', () => {
    const reload = vi.fn()
    reloadOnUpdate({}, reload)
    expect(reload).not.toHaveBeenCalled()
  })
})
