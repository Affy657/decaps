import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { createQueryClient, shouldRetry } from './queryClient'

describe('shouldRetry', () => {
  it('gives up at once on a refused request', () => {
    expect(shouldRetry(0, new ApiError(400))).toBe(false)
  })

  it('tries again after a server error', () => {
    expect(shouldRetry(0, new ApiError(503))).toBe(true)
  })

  it('tries again after a network error', () => {
    expect(shouldRetry(1, new TypeError('Failed to fetch'))).toBe(true)
  })

  it('stops after two more tries', () => {
    expect(shouldRetry(2, new ApiError(503))).toBe(false)
  })
})

describe('createQueryClient', () => {
  it('does not fetch again when the app comes back to the foreground', () => {
    expect(createQueryClient().getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false)
  })
})
