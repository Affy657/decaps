import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toGtin } from '@/shared/domain/gtin'
import { startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { heldAnswer } from '@/shared/test/answers'
import { createDetector, pickEngine, type DetectedCode } from './detector'
import { useBarcodeScanner } from './useBarcodeScanner'

vi.mock('./detector')

const VALID_CODE: DetectedCode = { rawValue: '2000000000015', format: 'ean_13' }
const OTHER_CODE: DetectedCode = { rawValue: '2000000000022', format: 'ean_13' }
const FRIEND_CODE: DetectedCode = {
  rawValue: `${window.location.origin}/Lucas`,
  format: 'qr_code',
}
const steady = (code: DetectedCode): DetectedCode[][] => Array.from({ length: 3 }, () => [code])
const WRONG_CODE: DetectedCode = { rawValue: '2000000000016', format: 'ean_13' }

const stopTrack = vi.fn()
const stream = {
  getVideoTracks: () => [],
  getTracks: () => [{ stop: stopTrack }],
} as unknown as MediaStream

type ApplyConstraints = (constraints: MediaTrackConstraints) => Promise<void>

const refuseUnsupportedFirstSet: ApplyConstraints = ({ advanced }) =>
  advanced?.[0]?.focusMode === undefined
    ? Promise.resolve()
    : Promise.reject(new DOMException('Unsupported focusMode.', 'OverconstrainedError'))

function streamOf(
  capabilities: MediaTrackCapabilities | undefined,
  applyConstraints = vi.fn<ApplyConstraints>(() => Promise.resolve()),
) {
  const track = {
    addEventListener: vi.fn(),
    applyConstraints,
    stop: stopTrack,
    ...(capabilities !== undefined && { getCapabilities: () => capabilities }),
  }
  return { getVideoTracks: () => [track], getTracks: () => [track] } as unknown as MediaStream
}

const getUserMedia = vi.fn<() => Promise<MediaStream>>()

function fakeVideo({
  play = () => Promise.resolve(),
  pause = vi.fn(),
  readyState = HTMLMediaElement.HAVE_ENOUGH_DATA,
}: { play?: () => Promise<void>; pause?: () => void; readyState?: number } = {}) {
  return {
    readyState,
    play,
    pause,
    srcObject: null,
  } as unknown as HTMLVideoElement
}

function detectInOrder(...frames: DetectedCode[][]) {
  const detect = vi.fn(() => Promise.resolve(frames.shift() ?? []))
  vi.mocked(createDetector).mockResolvedValue({ detect })
  return detect
}

const onRead = vi.fn()

function renderScanner(element = fakeVideo()) {
  return renderHook(() => {
    const scanner = useBarcodeScanner(onRead)
    scanner.videoRef.current = element
    return scanner
  })
}

function filmWithTrack(facts: Partial<MediaStreamTrack> = {}) {
  const track = Object.assign(new EventTarget(), {
    stop: stopTrack,
    applyConstraints: vi.fn(() => Promise.resolve()),
    ...facts,
  })
  getUserMedia.mockResolvedValue({
    getVideoTracks: () => [track],
    getTracks: () => [track],
  } as unknown as MediaStream)
  return track
}

function answerPermission(query: () => Promise<{ readonly state: PermissionState }>) {
  Object.defineProperty(navigator, 'permissions', { configurable: true, value: { query } })
}

async function readOneCode(element = fakeVideo()) {
  const { result } = renderScanner(element)
  await act(() => result.current.start())
  await waitFor(() => expect(result.current.status).toBe('read'))
  return result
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
    stopSimulation()
    Reflect.deleteProperty(navigator, 'vibrate')
    Reflect.deleteProperty(navigator, 'permissions')
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('reads the code of a simulation, whatever the camera sees', async () => {
    detectInOrder(...steady(OTHER_CODE))
    startSimulation({ path: '/app/scan', scannedCode: toGtin('2000000000015', 'ean_13') })
    const { result } = renderScanner()
    await act(() => result.current.start())
    expect(result.current.status).toBe('scanning')
    await waitFor(() => expect(result.current.status).toBe('read'), { timeout: 3000 })
    expect(onRead).toHaveBeenCalledExactlyOnceWith({ kind: 'beer', gtin: '02000000000015' })
  })

  it('starts idle', () => {
    detectInOrder()
    expect(renderScanner().result.current.status).toBe('idle')
  })

  it('films at once when the camera is already allowed', async () => {
    answerPermission(() => Promise.resolve({ state: 'granted' }))
    detectInOrder()
    const { result } = renderScanner()
    await waitFor(() => expect(result.current.status).toBe('scanning'))
  })

  it('films at once when it already filmed on this phone', async () => {
    detectInOrder(...steady(VALID_CODE))
    const first = renderScanner()
    await act(() => first.result.current.start())
    first.unmount()
    const { result } = renderScanner()
    expect(result.current.status).toBe('resuming')
    await waitFor(() => expect(result.current.status).toBe('scanning'))
  })

  it.each([
    ['nobody chose yet', () => Promise.resolve({ state: 'prompt' as const })],
    ['the phone does not say', () => Promise.reject(new TypeError('Unknown permission'))],
  ])('waits for a tap when %s', async (_, query) => {
    answerPermission(query)
    detectInOrder()
    const { result } = renderScanner()
    await act(async () => undefined)
    expect(result.current.status).toBe('idle')
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('waits for a tap again once the camera is refused', async () => {
    detectInOrder()
    const allowed = renderScanner()
    await act(() => allowed.result.current.start())
    allowed.unmount()
    getUserMedia.mockRejectedValue(new DOMException('No', 'NotAllowedError'))
    const refused = renderScanner()
    await waitFor(() => expect(refused.result.current.error).toBe('camera-denied'))
    refused.unmount()
    expect(renderScanner().result.current.status).toBe('idle')
  })

  it('does not film behind a member who already left', async () => {
    const permission = heldAnswer()
    answerPermission(async () => (await permission.promise).json())
    detectInOrder()
    renderScanner().unmount()
    await act(async () => permission.release(Response.json({ state: 'granted' })))
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('reports each code once', async () => {
    detectInOrder(...steady(VALID_CODE))
    await readOneCode()
    expect(onRead).toHaveBeenCalledExactlyOnceWith({ kind: 'beer', gtin: '02000000000015' })
  })

  it('does not believe a wrong code that a single picture gives', async () => {
    detectInOrder([OTHER_CODE], ...steady(VALID_CODE))
    await readOneCode()
    expect(onRead).toHaveBeenCalledExactlyOnceWith({ kind: 'beer', gtin: '02000000000015' })
  })

  it('reports the profile of a friend', async () => {
    detectInOrder([FRIEND_CODE])
    await readOneCode()
    expect(onRead).toHaveBeenCalledExactlyOnceWith({ kind: 'member', username: 'Lucas' })
  })

  it('keeps scanning past an invalid code', async () => {
    const detect = detectInOrder([WRONG_CODE], ...steady(VALID_CODE))
    await readOneCode()
    expect(detect).toHaveBeenCalledTimes(4)
  })

  it('survives a frame the detector cannot read', async () => {
    const detect = vi
      .fn()
      .mockRejectedValueOnce(new Error('Not ready'))
      .mockResolvedValue([VALID_CODE])
    vi.mocked(createDetector).mockResolvedValue({ detect })
    await readOneCode()
    expect(onRead).toHaveBeenLastCalledWith({ kind: 'beer', gtin: '02000000000015' })
  })

  it.each([
    ['native', 1280, 720],
    ['zxing', 1920, 1080],
  ] as const)('asks the camera for the size that %s reads best', async (engine, width, height) => {
    vi.mocked(pickEngine).mockResolvedValue(engine)
    detectInOrder(...steady(VALID_CODE))
    await readOneCode()
    expect(getUserMedia).toHaveBeenCalledWith({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: width },
        height: { ideal: height },
      },
    })
  })

  it('keeps scanning when the camera refuses continuous focus', async () => {
    const applyConstraints = vi.fn(() => Promise.reject(new Error('Not supported')))
    getUserMedia.mockResolvedValue({
      getVideoTracks: () => [{ applyConstraints, addEventListener: vi.fn() }],
      getTracks: () => [],
    } as unknown as MediaStream)
    detectInOrder(...steady(VALID_CODE))
    await readOneCode()
    expect(applyConstraints).toHaveBeenCalledWith({ advanced: [{ focusMode: 'continuous' }] })
  })

  describe('with a light', () => {
    const applyConstraints = vi.fn<ApplyConstraints>(() => Promise.resolve())

    beforeEach(() => {
      getUserMedia.mockResolvedValue(streamOf({ torch: true }, applyConstraints))
    })

    async function filmWithLight() {
      detectInOrder()
      const { result } = renderScanner()
      await act(() => result.current.start())
      applyConstraints.mockClear()
      return result
    }

    it('starts with the light off', async () => {
      const result = await filmWithLight()
      expect(result.current.light).toBe('off')
    })

    it('turns the light on, then off, and keeps the focus', async () => {
      const result = await filmWithLight()
      await act(async () => result.current.toggleLight())
      expect(result.current.light).toBe('on')
      expect(applyConstraints).toHaveBeenLastCalledWith({
        advanced: [{ torch: true }, { focusMode: 'continuous' }],
      })
      await act(async () => result.current.toggleLight())
      expect(result.current.light).toBe('off')
      expect(applyConstraints).toHaveBeenLastCalledWith({
        advanced: [{ torch: false }, { focusMode: 'continuous' }],
      })
    })

    it('turns the light on when the camera cannot focus continuously', async () => {
      const result = await filmWithLight()
      applyConstraints.mockImplementationOnce(refuseUnsupportedFirstSet)
      await act(async () => result.current.toggleLight())
      expect(result.current.light).toBe('on')
    })

    it('says that the light is off when the phone refuses it', async () => {
      const result = await filmWithLight()
      applyConstraints.mockRejectedValueOnce(new Error('Too hot'))
      await act(async () => result.current.toggleLight())
      expect(result.current.light).toBe('off')
    })

    it('rests the light once a code is read, and lights the next scan', async () => {
      const detect = detectInOrder()
      const { result } = renderScanner()
      await act(() => result.current.start())
      await act(async () => result.current.toggleLight())
      detect.mockResolvedValue([VALID_CODE])
      await waitFor(() => expect(result.current.status).toBe('read'))
      expect(applyConstraints).toHaveBeenLastCalledWith({
        advanced: [{ torch: false }, { focusMode: 'continuous' }],
      })
      await act(async () => result.current.scan())
      expect(result.current.light).toBe('on')
      expect(applyConstraints).toHaveBeenLastCalledWith({
        advanced: [{ torch: true }, { focusMode: 'continuous' }],
      })
    })
  })

  it.each([
    ['has none', streamOf({})],
    ['does not say', streamOf(undefined)],
  ])('offers no light when the camera %s', async (_, camera) => {
    getUserMedia.mockResolvedValue(camera)
    detectInOrder()
    const { result } = renderScanner()
    await act(() => result.current.start())
    expect(result.current.light).toBe('absent')
  })

  it('waits for the first image before reading', async () => {
    const detect = detectInOrder(...steady(VALID_CODE))
    const video = fakeVideo({ readyState: HTMLMediaElement.HAVE_NOTHING })
    const { result } = renderScanner(video)
    await act(() => result.current.start())
    expect(detect).not.toHaveBeenCalled()
    Object.assign(video, { readyState: HTMLMediaElement.HAVE_ENOUGH_DATA })
    await waitFor(() => expect(result.current.status).toBe('read'))
  })

  it('vibrates when a code is read', async () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate })
    detectInOrder(...steady(VALID_CODE))
    await readOneCode()
    expect(vibrate).toHaveBeenCalledOnce()
  })

  it('fails when the page has no video element', async () => {
    detectInOrder()
    const { result } = renderHook(() => useBarcodeScanner(onRead))
    await act(() => result.current.start())
    expect(result.current.error).toBe('camera-failed')
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('freezes the picture on the code it read, and moves again on the next scan', async () => {
    detectInOrder(...steady(VALID_CODE))
    const play = vi.fn(() => Promise.resolve())
    const pause = vi.fn()
    const video = fakeVideo({ play, pause })
    const result = await readOneCode(video)
    expect(pause).toHaveBeenCalledOnce()
    act(() => result.current.scan())
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('ignores the beer it has just read, even after a blurred frame', async () => {
    const detect = detectInOrder(...steady(VALID_CODE), [VALID_CODE], [], [VALID_CODE])
    const result = await readOneCode()
    act(() => result.current.scan())
    await waitFor(() => expect(detect).toHaveBeenCalledTimes(7))
    expect(result.current.status).toBe('scanning')
  })

  it('reads the same beer again once the camera has left it', async () => {
    const awayFromTheBeer = Array.from({ length: 5 }, () => [])
    detectInOrder(...steady(VALID_CODE), ...awayFromTheBeer, ...steady(VALID_CODE))
    const result = await readOneCode()
    act(() => result.current.scan())
    await waitFor(() => expect(result.current.status).toBe('read'), { timeout: 2000 })
  })

  it('reads another beer right away', async () => {
    detectInOrder(...steady(VALID_CODE), ...steady(OTHER_CODE))
    const result = await readOneCode()
    act(() => result.current.scan())
    await waitFor(() =>
      expect(onRead).toHaveBeenLastCalledWith({ kind: 'beer', gtin: '02000000000022' }),
    )
  })

  it('waits for the picture to move before it reads again', async () => {
    const detect = detectInOrder(...steady(VALID_CODE), ...steady(OTHER_CODE))
    const resumePicture: (() => void)[] = []
    const play = vi
      .fn(
        () =>
          new Promise<void>((resolve) => {
            resumePicture.push(resolve)
          }),
      )
      .mockResolvedValueOnce(undefined)
    const result = await readOneCode(fakeVideo({ play }))
    act(() => result.current.scan())
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)))
    expect(detect).toHaveBeenCalledTimes(3)
    act(() => resumePicture.forEach((resume) => resume()))
    await waitFor(() => expect(result.current.status).toBe('read'))
  })

  it('reports a camera that does not start again', async () => {
    detectInOrder(...steady(VALID_CODE))
    const play = vi
      .fn<() => Promise<void>>()
      .mockRejectedValue(new Error('gone'))
      .mockResolvedValueOnce(undefined)
    const result = await readOneCode(fakeVideo({ play }))
    act(() => result.current.scan())
    await waitFor(() => expect(result.current.error).toBe('camera-failed'))
  })

  it('films again on the next scan', async () => {
    detectInOrder(...steady(VALID_CODE))
    const result = await readOneCode()
    act(() => result.current.scan())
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

  it('lets go of the camera, then opens it again on the next scan', async () => {
    detectInOrder(...steady(VALID_CODE), ...steady(VALID_CODE), ...steady(OTHER_CODE))
    const result = await readOneCode()
    act(() => result.current.stop())
    expect(stopTrack).toHaveBeenCalled()
    expect(result.current.status).toBe('stopped')
    act(() => result.current.scan())
    expect(result.current.status).toBe('resuming')
    await waitFor(() =>
      expect(onRead).toHaveBeenLastCalledWith({ kind: 'beer', gtin: '02000000000022' }),
    )
    expect(onRead).toHaveBeenCalledTimes(2)
    expect(getUserMedia).toHaveBeenCalledTimes(2)
  })

  it('stays stopped when the camera opens too late', async () => {
    detectInOrder(...steady(VALID_CODE))
    const { result } = renderScanner()
    await act(async () => {
      const starting = result.current.start()
      result.current.stop()
      await starting
    })
    expect(stopTrack).toHaveBeenCalled()
    expect(result.current.status).toBe('stopped')
  })

  it.each([
    ['moves again', () => undefined],
    [
      'refuses to move',
      () => {
        throw new Error('Too late')
      },
    ],
  ])('stays stopped when the picture %s too late', async (_, answer) => {
    detectInOrder(...steady(VALID_CODE))
    const resuming = heldAnswer()
    const play = vi
      .fn<() => Promise<void>>()
      .mockResolvedValueOnce(undefined)
      .mockReturnValueOnce(resuming.promise.then(answer))
    const result = await readOneCode(fakeVideo({ play }))
    act(() => result.current.scan())
    act(() => result.current.stop())
    await act(async () => resuming.release(new Response()))
    expect(result.current.status).toBe('stopped')
  })

  it('explains that the camera needs https', async () => {
    detectInOrder()
    Reflect.deleteProperty(navigator, 'mediaDevices')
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

  it('says when the reader did not load, and blames neither the phone nor its camera', async () => {
    vi.mocked(createDetector).mockRejectedValue(new TypeError('Failed to fetch'))
    const { result } = renderScanner()
    await act(() => result.current.start())
    expect(result.current.error).toBe('reader-not-loaded')
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('says when the phone takes the camera back', async () => {
    detectInOrder()
    const track = filmWithTrack()
    const { result } = renderScanner()
    await act(() => result.current.start())
    act(() => {
      track.dispatchEvent(new Event('ended'))
    })
    expect(result.current.error).toBe('camera-failed')
  })

  it.each([
    ['opens a camera that froze while the phone was locked again', true, 2],
    ['leaves a camera that still films alone when the member comes back', false, 1],
  ])('%s', async (_, isFrozen, openings) => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    detectInOrder()
    filmWithTrack({ readyState: 'live', muted: isFrozen })
    const { result } = renderScanner()
    await act(() => result.current.start())
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await act(() => vi.advanceTimersByTimeAsync(2000))
    vi.useRealTimers()
    expect(getUserMedia).toHaveBeenCalledTimes(openings)
    expect(result.current.status).toBe('scanning')
  })

  it('opens the camera again when it fell asleep behind the beer it read', async () => {
    const track = filmWithTrack()
    detectInOrder(...steady(VALID_CODE), ...steady(OTHER_CODE))
    const result = await readOneCode()
    Object.assign(track, { muted: true })
    act(() => result.current.scan())
    expect(result.current.status).toBe('resuming')
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(2))
  })

  it('stops the camera when the video cannot play', async () => {
    detectInOrder()
    const { result } = renderScanner(
      fakeVideo({ play: () => Promise.reject(new Error('Blocked')) }),
    )
    await act(() => result.current.start())
    expect(result.current.error).toBe('camera-failed')
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('stops the camera when it opens after the page closed', async () => {
    detectInOrder()
    let openCamera: ((value: MediaStream) => void) | undefined
    getUserMedia.mockReturnValue(
      new Promise<MediaStream>((resolve) => {
        openCamera = resolve
      }),
    )
    const { result, unmount } = renderScanner()
    const starting = result.current.start()
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledOnce())
    unmount()
    openCamera?.(stream)
    await starting
    expect(stopTrack).toHaveBeenCalledOnce()
  })

  it('stops the camera when the page closes', async () => {
    detectInOrder(...steady(VALID_CODE))
    const { result, unmount } = renderScanner()
    await act(() => result.current.start())
    unmount()
    expect(stopTrack).toHaveBeenCalledOnce()
  })
})
