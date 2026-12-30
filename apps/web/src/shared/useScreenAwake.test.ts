import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { forgetPageVisibility, removeScreenLock, showPage, stubScreenLock } from './test/screen'
import { useScreenAwake } from './useScreenAwake'

const follow = (isNeeded: boolean) =>
  renderHook(({ needed }) => useScreenAwake(needed), { initialProps: { needed: isNeeded } })

describe('useScreenAwake', () => {
  afterEach(() => {
    removeScreenLock()
    forgetPageVisibility()
  })

  it('keeps the screen on only while it is needed', async () => {
    const { request, locks } = stubScreenLock()
    const { rerender } = follow(false)
    expect(request).not.toHaveBeenCalled()
    rerender({ needed: true })
    expect(request).toHaveBeenCalledExactlyOnceWith('screen')
    await waitFor(() => expect(locks).toHaveLength(1))
    expect(locks[0]?.release).not.toHaveBeenCalled()
    rerender({ needed: false })
    await waitFor(() => expect(locks[0]?.release).toHaveBeenCalledOnce())
  })

  it('lets the screen sleep once the page is gone, even when the phone answers late', async () => {
    const release = vi.fn(() => Promise.resolve())
    stubScreenLock(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve({ release }), 0)
        }),
    )
    follow(true).unmount()
    expect(release).not.toHaveBeenCalled()
    await waitFor(() => expect(release).toHaveBeenCalledOnce())
  })

  it('asks again when the app comes back, because the phone took it back', () => {
    const { request } = stubScreenLock()
    const { unmount } = follow(true)
    act(() => showPage('hidden'))
    expect(request).toHaveBeenCalledOnce()
    act(() => showPage('visible'))
    expect(request).toHaveBeenCalledTimes(2)
    unmount()
    act(() => showPage('visible'))
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('changes nothing on a phone that refuses, or does not know how', async () => {
    const { request } = stubScreenLock(() =>
      Promise.reject(new DOMException('low battery', 'NotAllowedError')),
    )
    follow(true).unmount()
    await waitFor(() => expect(request).toHaveBeenCalledOnce())
    removeScreenLock()
    expect(() => follow(true).unmount()).not.toThrow()
  })
})
