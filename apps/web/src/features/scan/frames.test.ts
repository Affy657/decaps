import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { heldAnswer } from '@/shared/test/answers'
import type { DetectedCode } from './detector'
import { readFrames, UNREADABLE_FRAME } from './frames'

const CODE: DetectedCode = { rawValue: '2000000000015', format: 'ean_13' }
const READ = { kind: 'beer', gtin: '02000000000015' }
const video = { readyState: HTMLMediaElement.HAVE_ENOUGH_DATA } as HTMLVideoElement

describe('readFrames', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('gives each frame, until one settles', async () => {
    const detect = vi
      .fn<() => Promise<DetectedCode[]>>()
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error('Not ready'))
      .mockResolvedValue([CODE])
    const isSettledBy = vi.fn((frame: unknown) => frame !== null && frame !== UNREADABLE_FRAME)
    readFrames(video, { detect }, isSettledBy)
    await vi.advanceTimersByTimeAsync(1000)
    expect(isSettledBy.mock.calls).toEqual([[null], [UNREADABLE_FRAME], [READ]])
  })

  it('gives nothing more once stopped, even a frame being read', async () => {
    const reading = heldAnswer()
    const isSettledBy = vi.fn(() => false)
    const detect = async () => {
      await reading.promise
      return [CODE]
    }
    const stop = readFrames(video, { detect }, isSettledBy)
    stop()
    reading.release(new Response())
    await vi.advanceTimersByTimeAsync(1000)
    expect(isSettledBy).not.toHaveBeenCalled()
  })
})
