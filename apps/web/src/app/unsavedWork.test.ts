import { MutationObserver, QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hasUnsavedWork } from './unsavedWork'

function send(answer: () => Promise<void>) {
  const queryClient = new QueryClient()
  const sending = new MutationObserver(queryClient, { mutationFn: answer })
    .mutate()
    .catch(() => undefined)
  return { queryClient, sending }
}

describe('hasUnsavedWork', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('has none before the member changes anything', () => {
    expect(hasUnsavedWork(new QueryClient())).toBe(false)
  })

  it('has some until the server answers', async () => {
    const { queryClient } = send(() => new Promise(() => undefined))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(hasUnsavedWork(queryClient)).toBe(true)
  })

  it('has some while the member can still undo', async () => {
    const { queryClient, sending } = send(() => Promise.resolve())
    await sending
    expect(hasUnsavedWork(queryClient)).toBe(true)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(false)
  })

  it('has some after a refusal, which the member can send again', async () => {
    const { queryClient, sending } = send(() => Promise.reject(new Error('Refused')))
    await sending
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(true)
  })
})
