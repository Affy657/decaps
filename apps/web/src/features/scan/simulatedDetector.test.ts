import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { firstUsefulCode } from './scannedCode'
import { simulatedDetector } from './simulatedDetector'

const code = toGtin('2000000000015', 'ean_13') as Gtin

describe('simulatedDetector', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('leaves time to aim before it reads the code', async () => {
    const { detect } = simulatedDetector(code)
    expect(await detect()).toEqual([])
    vi.advanceTimersByTime(1500)
    expect(firstUsefulCode(await detect())).toEqual({ kind: 'beer', gtin: code })
  })

  it('shows the code on several pictures, then leaves time to aim again', async () => {
    const { detect } = simulatedDetector(code)
    await detect()
    vi.advanceTimersByTime(1500)
    expect(await detect()).toHaveLength(1)
    vi.advanceTimersByTime(900)
    expect(await detect()).toHaveLength(1)
    vi.advanceTimersByTime(100)
    expect(await detect()).toEqual([])
  })
})
