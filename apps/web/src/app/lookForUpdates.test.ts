import { describe, expect, it, vi } from 'vitest'
import { lookForUpdates } from './lookForUpdates'

function openApp(update: () => Promise<void>) {
  const page = Object.assign(new EventTarget(), { visibilityState: 'visible' as const })
  const getRegistration = vi.fn(() =>
    Promise.resolve({ update } as unknown as ServiceWorkerRegistration),
  )
  lookForUpdates(page, { getRegistration })
  return {
    show: (visibilityState: DocumentVisibilityState) => {
      Object.assign(page, { visibilityState })
      page.dispatchEvent(new Event('visibilitychange'))
    },
  }
}

describe('lookForUpdates', () => {
  it('looks for a new version when the app comes back on the screen', async () => {
    const update = vi.fn(() => Promise.resolve())
    const { show } = openApp(update)
    show('hidden')
    await Promise.resolve()
    expect(update).not.toHaveBeenCalled()
    show('visible')
    await vi.waitFor(() => expect(update).toHaveBeenCalledOnce())
  })

  it('waits for the next time when there is no network', async () => {
    const update = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')))
    const { show } = openApp(update)
    show('visible')
    await vi.waitFor(() => expect(update).toHaveBeenCalledOnce())
    show('visible')
    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(2))
  })

  it('does nothing in a browser without service workers', () => {
    const page = Object.assign(new EventTarget(), { visibilityState: 'visible' as const })
    lookForUpdates(page, undefined)
    expect(() => page.dispatchEvent(new Event('visibilitychange'))).not.toThrow()
  })
})
