import { afterEach, describe, expect, it, vi } from 'vitest'
import { startErrorTracking } from './startErrorTracking'
import { trackErrors } from './errorTracking'

vi.mock('./errorTracking', () => ({ trackErrors: vi.fn() }))

const failure = new Error('The cap is stuck.')

describe('startErrorTracking', () => {
  afterEach(() => {
    vi.mocked(trackErrors).mockReset()
  })

  it('tracks nothing without an address to send to', async () => {
    await startErrorTracking(undefined, '1.2.3')(failure)
    expect(trackErrors).not.toHaveBeenCalled()
  })

  it('reports an error once the tracker is loaded', async () => {
    const report = vi.fn()
    vi.mocked(trackErrors).mockReturnValue(report)
    await startErrorTracking('https://key@errors.example/1', '1.2.3')(failure)
    expect(trackErrors).toHaveBeenCalledWith('https://key@errors.example/1', '1.2.3')
    expect(report).toHaveBeenCalledWith(failure)
  })

  it('leaves the app alone when the tracker does not load', async () => {
    vi.mocked(trackErrors).mockImplementation(() => {
      throw new Error('Blocked by the browser.')
    })
    await expect(
      startErrorTracking('https://key@errors.example/1', '1.2.3')(failure),
    ).resolves.toBeUndefined()
  })
})
