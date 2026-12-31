import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reloadOnUpdate } from './reloadOnUpdate'

const CONTROLLER = {} as ServiceWorker

function openPage(controller: ServiceWorker | null = CONTROLLER) {
  const serviceWorker = Object.assign(new EventTarget(), { controller })
  const page = new EventTarget()
  const isBusy = vi.fn(() => false)
  const isResting = vi.fn(() => true)
  const reload = vi.fn()
  const onPageChange = vi.fn<Parameters<typeof reloadOnUpdate>[2]['onPageChange']>()
  reloadOnUpdate(serviceWorker, page, { onPageChange, isBusy, isResting, reload })
  const changeVisibility = () => page.dispatchEvent(new Event('visibilitychange'))
  return {
    isBusy,
    isResting,
    reload,
    receiveVersion: () => serviceWorker.dispatchEvent(new Event('controllerchange')),
    changePage: (isBroken = false) => {
      for (const [listener] of onPageChange.mock.calls) listener(isBroken)
      if (!isBroken) vi.runAllTimers()
    },
    touch: () => page.dispatchEvent(new Event('pointerdown')),
    type: () => page.dispatchEvent(new Event('keydown')),
    leave: changeVisibility,
    comeBack: changeVisibility,
  }
}

describe('reloadOnUpdate', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lets a page that leaves start its last work, and waits for it', () => {
    const { reload, receiveVersion, changePage, touch, isBusy } = openPage()
    touch()
    receiveVersion()
    setTimeout(() => isBusy.mockReturnValue(true), 600)
    changePage()
    expect(reload).not.toHaveBeenCalled()
  })

  it('opens the new version on a page that nobody has touched yet', () => {
    const { reload, receiveVersion, isResting } = openPage()
    isResting.mockReturnValue(false)
    expect(reload).not.toHaveBeenCalled()
    receiveVersion()
    expect(reload).toHaveBeenCalledOnce()
  })

  it.each(['touch', 'type'] as const)(
    'waits for the next page after a member starts to %s',
    (use) => {
      const app = openPage()
      app.changePage()
      app[use]()
      app.receiveVersion()
      expect(app.reload).not.toHaveBeenCalled()
      app.changePage()
      expect(app.reload).toHaveBeenCalledOnce()
    },
  )

  it('opens the version that arrives when a member comes back, before they touch the page', () => {
    const { reload, receiveVersion, touch, leave, comeBack } = openPage()
    touch()
    leave()
    comeBack()
    expect(reload).not.toHaveBeenCalled()
    receiveVersion()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('opens the version that was waiting as soon as the member leaves the app', () => {
    const { reload, receiveVersion, touch, leave } = openPage()
    touch()
    receiveVersion()
    expect(reload).not.toHaveBeenCalled()
    leave()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('keeps what a member started before they left the app', () => {
    const { reload, receiveVersion, touch, leave, comeBack, isResting } = openPage()
    isResting.mockReturnValue(false)
    touch()
    leave()
    receiveVersion()
    comeBack()
    expect(reload).not.toHaveBeenCalled()
  })

  it('keeps the unsaved work of a member who left the app', () => {
    const { reload, receiveVersion, touch, leave, comeBack, isBusy } = openPage()
    isBusy.mockReturnValue(true)
    touch()
    receiveVersion()
    leave()
    expect(reload).not.toHaveBeenCalled()
    isBusy.mockReturnValue(false)
    comeBack()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('waits until the work of the member is saved', () => {
    const { reload, receiveVersion, changePage, touch, isBusy } = openPage()
    touch()
    receiveVersion()
    isBusy.mockReturnValueOnce(true)
    changePage()
    expect(reload).not.toHaveBeenCalled()
    changePage()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not leave a member on a page that the old version can no longer open', () => {
    const { reload, receiveVersion, changePage, touch, isBusy } = openPage()
    touch()
    receiveVersion()
    isBusy.mockReturnValue(true)
    changePage(true)
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not reload the very first visit, which already has the last version', () => {
    const { reload, receiveVersion, changePage, leave } = openPage(null)
    receiveVersion()
    changePage()
    leave()
    expect(reload).not.toHaveBeenCalled()
  })

  it('takes the version that comes later during the first visit', () => {
    const { reload, receiveVersion, changePage, touch } = openPage(null)
    touch()
    receiveVersion()
    receiveVersion()
    changePage()
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does nothing in a browser without service workers', () => {
    const onPageChange = vi.fn()
    reloadOnUpdate(undefined, document, {
      onPageChange,
      isBusy: () => false,
      isResting: () => true,
      reload: vi.fn(),
    })
    expect(onPageChange).not.toHaveBeenCalled()
  })
})
