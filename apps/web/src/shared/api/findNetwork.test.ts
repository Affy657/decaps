import { onlineManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { findNetwork } from './findNetwork'

describe('findNetwork', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
  })

  it('trusts an answer of the server more than the browser', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })))
    onlineManager.setOnline(false)
    await findNetwork()
    expect(onlineManager.isOnline()).toBe(true)
  })

  it('stays without network when nothing answers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    onlineManager.setOnline(false)
    await findNetwork()
    expect(onlineManager.isOnline()).toBe(false)
  })

  it('asks nothing when there is a network', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    await findNetwork()
    expect(fetch).not.toHaveBeenCalled()
  })
})
