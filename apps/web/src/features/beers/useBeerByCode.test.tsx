import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { useBeerByCode } from './useBeerByCode'

const GTIN = toGtin('2000000000015', 'ean_13')

const lookUp = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return renderHook(({ gtin }: { gtin: Gtin | null }) => useBeerByCode(gtin), {
    wrapper,
    initialProps: { gtin: GTIN },
  })
}

const serverFails = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(Response.json({}, { status: 500 }))),
  )

const serverNeverAnswers = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => undefined)),
  )

describe('useBeerByCode', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the problem while it asks again', async () => {
    serverFails()
    const { result } = lookUp()
    await waitFor(() => expect(result.current.problem).toBe('serverDown'))
    serverNeverAnswers()
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.isRetrying).toBe(true))
    expect(result.current).toMatchObject({ problem: 'serverDown', isLooking: false })
  })

  it('looks from the start when the same code is scanned again', async () => {
    serverFails()
    const { result, rerender } = lookUp()
    await waitFor(() => expect(result.current.problem).toBe('serverDown'))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.isRetrying).toBe(false))
    serverNeverAnswers()
    rerender({ gtin: null })
    rerender({ gtin: GTIN })
    await waitFor(() => expect(result.current.isLooking).toBe(true))
    expect(result.current).toMatchObject({ problem: null, isRetrying: false })
  })
})
