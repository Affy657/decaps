import { describe, expect, it, vi } from 'vitest'
import { downloadTogether } from './downloadTogether'

function openCache(kept: readonly string[], download: (url: string) => Promise<void>) {
  const add = vi.fn(download)
  const match = (url: string) => Promise.resolve(kept.includes(url) ? new Response() : undefined)
  return { add, cache: { add, match } as unknown as Cache }
}

describe('downloadTogether', () => {
  it('asks for every file without waiting for the one before', async () => {
    const { add, cache } = openCache([], () => new Promise(() => undefined))
    void downloadTogether(cache, ['a.js', 'b.js', 'c.js'])
    await vi.waitFor(() => expect(add).toHaveBeenCalledTimes(3))
  })

  it('leaves out the files that the phone already has', async () => {
    const { add, cache } = openCache(['a.js'], () => Promise.resolve())
    await downloadTogether(cache, ['a.js', 'b.js'])
    expect(add).toHaveBeenCalledExactlyOnceWith('b.js')
  })

  it('waits for the others when one file is refused', async () => {
    const slowFile = new EventTarget()
    const arrival = new Promise<void>((resolve) => {
      slowFile.addEventListener('arrive', () => resolve())
    })
    const { add, cache } = openCache([], (url) =>
      url === 'a.js' ? Promise.reject(new TypeError('Failed to fetch')) : arrival,
    )
    const done = vi.fn()
    const downloading = downloadTogether(cache, ['a.js', 'b.js']).then(done)
    await vi.waitFor(() => expect(add).toHaveBeenCalledTimes(2))
    expect(done).not.toHaveBeenCalled()
    slowFile.dispatchEvent(new Event('arrive'))
    await downloading
    expect(done).toHaveBeenCalledOnce()
  })
})
