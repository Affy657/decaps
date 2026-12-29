import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubApi } from '../test/answers'
import { apiClient } from './client'
import { freshness } from './freshness'

const NOW = Date.UTC(2026, 11, 29, 20)
const FRESH_MS = 30_000
const freshnessOfReadingAt = (dataUpdatedAt: number) => freshness({ state: { dataUpdatedAt } })

const follow = (username: string) =>
  apiClient.PUT('/me/following/{username}', { params: { path: { username } } })

describe('how long an answer stays fresh', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
    stubApi({
      'PUT /me/following/lucas': () => new Response(null, { status: 204 }),
      'PUT /me/following/nobody': () => new Response(null, { status: 404 }),
      'GET /me/feed': () => Response.json([]),
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('spares the server when the member comes back to a screen at once', () => {
    expect(freshnessOfReadingAt(NOW)).toBe(FRESH_MS)
  })

  it('ends when the member changes something', async () => {
    await follow('lucas')
    expect(freshnessOfReadingAt(NOW - 1)).toBe(0)
    expect(freshnessOfReadingAt(NOW + 1)).toBe(FRESH_MS)
  })

  it('lasts through a change that the server refused, and through a reading', async () => {
    vi.setSystemTime(NOW + 1000)
    await follow('nobody')
    await apiClient.GET('/me/feed')
    expect(freshnessOfReadingAt(NOW + 1)).toBe(FRESH_MS)
  })
})
