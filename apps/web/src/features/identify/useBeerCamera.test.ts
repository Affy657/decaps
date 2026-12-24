import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useBeerCamera } from './useBeerCamera'

const track = Object.assign(new EventTarget(), {
  stop: vi.fn(),
  applyConstraints: vi.fn().mockResolvedValue(undefined),
})
const stream = { getTracks: () => [track], getVideoTracks: () => [track] }

function plugCamera(getUserMedia: () => Promise<unknown>) {
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn(getUserMedia) } })
}

function openCamera(play = () => Promise.resolve()) {
  const video = document.createElement('video')
  video.play = play
  return renderHook(() => {
    const camera = useBeerCamera()
    camera.videoRef.current = video
    return camera
  })
}

describe('useBeerCamera', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('films until the member leaves', async () => {
    plugCamera(() => Promise.resolve(stream))
    const { result, unmount } = openCamera()
    expect(result.current.status).toBe('starting')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    unmount()
    await waitFor(() => expect(track.stop).toHaveBeenCalled())
  })

  it('lights the beer up with the lamp of the phone', async () => {
    const lamp = Object.assign(new EventTarget(), {
      stop: vi.fn(),
      applyConstraints: vi.fn().mockResolvedValue(undefined),
      getCapabilities: () => ({ torch: true }),
    })
    plugCamera(() => Promise.resolve({ getTracks: () => [lamp], getVideoTracks: () => [lamp] }))
    const { result } = openCamera()
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.light).toBe('off')
    act(() => result.current.toggleLight())
    expect(result.current.light).toBe('on')
    expect(lamp.applyConstraints).toHaveBeenLastCalledWith({
      advanced: [{ focusMode: 'continuous' }, { torch: true }],
    })
  })

  it('says when there is no camera', async () => {
    plugCamera(() => Promise.reject(new DOMException('denied', 'NotAllowedError')))
    const { result } = openCamera()
    await waitFor(() => expect(result.current.status).toBe('failed'))
  })

  it('offers another way when the phone takes the camera back', async () => {
    plugCamera(() => Promise.resolve(stream))
    const { result } = openCamera()
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => {
      track.dispatchEvent(new Event('ended'))
    })
    expect(result.current.status).toBe('failed')
  })

  it('releases a camera that cannot play', async () => {
    plugCamera(() => Promise.resolve(stream))
    const { result } = openCamera(() => Promise.reject(new Error('blocked')))
    await waitFor(() => expect(result.current.status).toBe('failed'))
    expect(track.stop).toHaveBeenCalled()
  })

  it('releases a camera that opens after the member left', async () => {
    plugCamera(() => new Promise((resolve) => setTimeout(resolve, 0, stream)))
    const play = vi.fn(() => Promise.resolve())
    openCamera(play).unmount()
    await waitFor(() => expect(track.stop).toHaveBeenCalled())
    expect(play).not.toHaveBeenCalled()
  })
})
