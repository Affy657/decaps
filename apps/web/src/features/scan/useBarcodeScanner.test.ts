import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine, type DetectedCode } from './detector'
import { useBarcodeScanner } from './useBarcodeScanner'

vi.mock('./detector')

const VALID_CODE: DetectedCode = { rawValue: '5410228142218', format: 'ean_13' }
const WRONG_CODE: DetectedCode = { rawValue: '5410228142219', format: 'ean_13' }

const stopTrack = vi.fn()
const stream = {
  getVideoTracks: () => [],
  getTracks: () => [{ stop: stopTrack }],
} as unknown as MediaStream
const getUserMedia = vi.fn<() => Promise<MediaStream>>()

const video = {
  readyState: HTMLMediaElement.HAVE_ENOUGH_DATA,
  play: () => Promise.resolve(),
  srcObject: null,
} as unknown as HTMLVideoElement

function detectInOrder(...frames: DetectedCode[][]) {
  const detect = vi.fn(() => Promise.resolve(frames.shift() ?? []))
  vi.mocked(createDetector).mockResolvedValue({ detect })
  return detect
}

function renderScanner(element = video) {
  const rendered = renderHook(() => useBarcodeScanner())
  rendered.result.current.videoRef.current = element
  return rendered
}

describe('useBarcodeScanner', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    })
    vi.mocked(pickEngine).mockResolvedValue('native')
    getUserMedia.mockResolvedValue(stream)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('starts idle', () => {
    detectInOrder()
    expect(renderScanner().result.current.status).toBe('idle')
  })

  it('reads a code and normalizes it to a GTIN', async () => {
    detectInOrder([VALID_CODE])
    const { result } = renderScanner()
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.status).toBe('read'))
    expect(result.current.gtin).toBe('05410228142218')
  })

  it('keeps scanning past an invalid code', async () => {
    const detect = detectInOrder([WRONG_CODE], [VALID_CODE])
    const { result } = renderScanner()
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.status).toBe('read'))
    expect(detect).toHaveBeenCalledTimes(2)
  })

  it('survives a frame the detector cannot read', async () => {
    const detect = vi
      .fn()
      .mockRejectedValueOnce(new Error('Not ready'))
      .mockResolvedValue([VALID_CODE])
    vi.mocked(createDetector).mockResolvedValue({ detect })
    const { result } = renderScanner()
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.status).toBe('read'))
  })

  it('forgets the last code when scanning again', async () => {
    detectInOrder([VALID_CODE])
    const { result } = renderScanner()
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.status).toBe('read'))
    act(() => result.current.scan())
    expect(result.current.gtin).toBeNull()
    expect(result.current.status).toBe('scanning')
  })

  it.each([
    ['NotAllowedError', 'camera-denied'],
    ['NotFoundError', 'camera-missing'],
    ['AbortError', 'camera-failed'],
  ])('maps %s to %s', async (errorName, expected) => {
    detectInOrder()
    getUserMedia.mockRejectedValue(new DOMException('Camera error', errorName))
    const { result } = renderScanner()
    await act(() => result.current.start())
    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe(expected)
  })

  it('explains that the camera needs https', async () => {
    detectInOrder()
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined })
    const { result } = renderScanner()
    await act(() => result.current.start())
    expect(result.current.error).toBe('insecure-context')
  })

  it('tells when the reader keeps failing and stops the camera', async () => {
    vi.mocked(createDetector).mockResolvedValue({
      detect: () => Promise.reject(new Error('The reader cannot load')),
    })
    const { result } = renderScanner()
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.status).toBe('error'), { timeout: 3000 })
    expect(result.current.error).toBe('reader-failed')
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('stops the camera when the video cannot play', async () => {
    detectInOrder()
    const stuckVideo = { ...video, play: () => Promise.reject(new Error('Blocked')) }
    const { result } = renderScanner(stuckVideo as unknown as HTMLVideoElement)
    await act(() => result.current.start())
    expect(result.current.error).toBe('camera-failed')
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('stops the camera when it opens after the page closed', async () => {
    detectInOrder()
    let openCamera: (value: MediaStream) => void = () => undefined
    getUserMedia.mockReturnValue(
      new Promise<MediaStream>((resolve) => {
        openCamera = resolve
      }),
    )
    const { result, unmount } = renderScanner()
    const starting = result.current.start()
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledOnce())
    unmount()
    openCamera(stream)
    await starting
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('stops the camera when the page closes', async () => {
    detectInOrder([VALID_CODE])
    const { result, unmount } = renderScanner()
    await act(() => result.current.start())
    unmount()
    expect(stopTrack).toHaveBeenCalledOnce()
  })
})
