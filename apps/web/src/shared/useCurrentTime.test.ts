import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCurrentTime } from './useCurrentTime'

const NOW = Date.UTC(2026, 11, 29, 12)
const DAY = 24 * 60 * 60_000

describe('useCurrentTime', () => {
  afterEach(() => vi.useRealTimers())

  it.each([
    ['the opening of the screen, for an answer read the day before', NOW - DAY, NOW],
    ['the last reading, on a screen that stayed open', NOW + DAY, NOW + DAY],
  ])('gives %s', (_time, readAt, expected) => {
    vi.useFakeTimers({ now: NOW })
    expect(renderHook(() => useCurrentTime(readAt)).result.current).toBe(expected)
  })
})
