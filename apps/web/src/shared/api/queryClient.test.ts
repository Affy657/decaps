import { onlineManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, TooLongError } from './errors'
import { startSimulation, stopSimulation } from '../simulation/simulation'
import { createQueryClient, PROFILE_KEY, SECOND_CHECK_KEY, shouldRetry } from './queryClient'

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

  it('does not wait again for a server that took too long', () => {
    expect(shouldRetry(0, new TooLongError())).toBe(false)
  })

  it('gives up at once while the admin tests a case, so that its error shows', () => {
    startSimulation({ path: '/' })
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(false)
    stopSimulation()
  })

  it('stops after two more tries', () => {
    expect(shouldRetry(2, new ApiError(503))).toBe(false)
  })
})

describe('createQueryClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    onlineManager.setOnline(true)
  })

  it('knows that there is no network when the app opens', () => {
    vi.stubGlobal('navigator', { onLine: false })
    createQueryClient()
    expect(onlineManager.isOnline()).toBe(false)
  })

  it('does not fetch again when the app comes back to the foreground', () => {
    expect(createQueryClient().getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false)
  })

  it.each([
    [401, null, true],
    [403, 'accountSuspended', true],
    [403, 'additionsBlocked', false],
    [500, null, false],
  ] as const)(
    'after a %i with %s, asks who is signed in: %s',
    async (status, code, isAskedAgain) => {
      const client = createQueryClient()
      client.setQueryData(PROFILE_KEY, 'a member')
      const refuse = () => Promise.reject(new ApiError(status, code))
      const refused = client.query({ queryKey: ['beers'], queryFn: refuse, retry: false })
      await expect(refused).rejects.toThrow(ApiError)
      expect(client.getQueryState(PROFILE_KEY)?.isInvalidated).toBe(isAskedAgain)
    },
  )

  it.each([
    ['secondCheckNeeded', true],
    ['additionsBlocked', false],
  ] as const)(
    'after a change refused with %s, asks whether the admin is open: %s',
    async (code, isAskedAgain) => {
      const client = createQueryClient()
      client.setQueryData(SECOND_CHECK_KEY, 'open')
      const change = client.getMutationCache().build(client, {
        mutationFn: () => Promise.reject(new ApiError(403, code)),
      })
      await expect(change.execute(undefined)).rejects.toThrow(ApiError)
      expect(client.getQueryState(SECOND_CHECK_KEY)?.isInvalidated).toBe(isAskedAgain)
    },
  )
})
