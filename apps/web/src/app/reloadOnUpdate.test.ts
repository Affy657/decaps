import { describe, expect, it, vi } from 'vitest'
import { reloadOnUpdate } from './reloadOnUpdate'

const CONTROLLER = {} as ServiceWorker

type Opening = { readonly controller?: ServiceWorker | null; readonly isTouched?: boolean }

function openPage({ controller = CONTROLLER, isTouched = false }: Opening = {}) {
  const serviceWorker = Object.assign(new EventTarget(), { controller })
  const isBusy = vi.fn(() => false)
  const reload = vi.fn()
  const onPageChange = vi.fn<Parameters<typeof reloadOnUpdate>[1]['onPageChange']>()
  reloadOnUpdate(
    { serviceWorker, userActivation: { hasBeenActive: isTouched } },
    { onPageChange, isBusy, reload },
  )
  return {
    isBusy,
    reload,
    receiveVersion: () => serviceWorker.dispatchEvent(new Event('controllerchange')),
    changePage: (isBroken = false) => {
      for (const [listener] of onPageChange.mock.calls) listener(isBroken)
    },
  }
}

describe('reloadOnUpdate', () => {
  it('opens the new version on a page that nobody has touched yet', () => {
    const { reload, receiveVersion } = openPage()
    expect(reload).not.toHaveBeenCalled()
    receiveVersion()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('waits for the next page when a member is already using the app', () => {
    const { reload, receiveVersion, changePage } = openPage({ isTouched: true })
    changePage()
    receiveVersion()
    expect(reload).not.toHaveBeenCalled()
    changePage()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('waits until the work of the member is saved', () => {
    const { reload, receiveVersion, changePage, isBusy } = openPage({ isTouched: true })
    receiveVersion()
    isBusy.mockReturnValueOnce(true)
    changePage()
    expect(reload).not.toHaveBeenCalled()
    changePage()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not leave a member on a page that the old version can no longer open', () => {
    const { reload, receiveVersion, changePage, isBusy } = openPage({ isTouched: true })
    receiveVersion()
    isBusy.mockReturnValue(true)
    changePage(true)
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not reload the very first visit, which already has the last version', () => {
    const { reload, receiveVersion, changePage } = openPage({ controller: null })
    receiveVersion()
    changePage()
    expect(reload).not.toHaveBeenCalled()
  })

  it('takes the version that comes later during the first visit', () => {
    const { reload, receiveVersion, changePage } = openPage({ controller: null, isTouched: true })
    receiveVersion()
    receiveVersion()
    changePage()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('waits for the next page in a browser that cannot tell whether the page was touched', () => {
    const serviceWorker = Object.assign(new EventTarget(), { controller: CONTROLLER })
    const reload = vi.fn()
    reloadOnUpdate({ serviceWorker }, { onPageChange: vi.fn(), isBusy: () => false, reload })
    serviceWorker.dispatchEvent(new Event('controllerchange'))
    expect(reload).not.toHaveBeenCalled()
  })

  it('does nothing in a browser without service workers', () => {
    const onPageChange = vi.fn()
    reloadOnUpdate({}, { onPageChange, isBusy: () => false, reload: vi.fn() })
    expect(onPageChange).not.toHaveBeenCalled()
  })
})
