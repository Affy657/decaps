import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './client'
import { TooLongError } from './errors'

function silentServer(_request: Request, { signal }: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    signal?.addEventListener('abort', () =>
      reject(new DOMException('Fetch is aborted', 'AbortError')),
    )
  })
}

function endlessAnswer(_request: Request, { signal }: RequestInit): Promise<Response> {
  const body = new ReadableStream({
    start: (stream) => signal?.addEventListener('abort', () => stream.error(signal.reason)),
  })
  return Promise.resolve(new Response(body))
}

describe('apiClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('gives up on a server that never answers', async () => {
    const patience = new AbortController()
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(patience.signal)
    vi.stubGlobal('fetch', vi.fn(silentServer))
    const answer = apiClient.GET('/me')
    patience.abort(new DOMException('Too long', 'TimeoutError'))
    await expect(answer).rejects.toThrow(TooLongError)
    expect(timeout).toHaveBeenCalledWith(20_000)
  })

  it('gives up on an answer that never ends', async () => {
    const patience = new AbortController()
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(patience.signal)
    const fetch = vi.fn(endlessAnswer)
    vi.stubGlobal('fetch', fetch)
    const answer = apiClient.GET('/me')
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce())
    patience.abort(new DOMException('Too long', 'TimeoutError'))
    await expect(answer).rejects.toThrow(TooLongError)
  })

  it('still stops a request that the app no longer needs', async () => {
    const need = new AbortController()
    vi.stubGlobal('fetch', vi.fn(silentServer))
    const answer = apiClient.GET('/me', { signal: need.signal })
    need.abort()
    await expect(answer).rejects.toThrow('Fetch is aborted')
  })
})
