import { useCallback, useEffect, useRef, useState } from 'react'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { createDetector, pickEngine, type Detector, type Engine } from './detector'

declare global {
  interface MediaTrackConstraintSet {
    focusMode?: 'continuous'
  }
}

export type ScannerStatus = 'idle' | 'starting' | 'scanning' | 'read' | 'error'
export type ScannerError =
  'camera-denied' | 'camera-missing' | 'insecure-context' | 'camera-failed' | 'reader-failed'

const SCAN_INTERVAL_MS = 100
const READ_VIBRATION_MS = 60
const MAX_UNREADABLE_FRAMES = 10
const UNREADABLE_FRAME = Symbol('unreadable frame')

type Frame = Gtin | null | typeof UNREADABLE_FRAME

function toScannerError(cause: unknown): ScannerError {
  if (navigator.mediaDevices === undefined) return 'insecure-context'
  if (cause instanceof DOMException && cause.name === 'NotAllowedError') return 'camera-denied'
  if (cause instanceof DOMException && cause.name === 'NotFoundError') return 'camera-missing'
  return 'camera-failed'
}

async function openCamera(engine: Engine): Promise<MediaStream> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: 'environment' },
      width: { ideal: engine === 'zxing' ? 1920 : 1280 },
      height: { ideal: engine === 'zxing' ? 1080 : 720 },
    },
  })
  const [track] = stream.getVideoTracks()
  await track?.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => undefined)
  return stream
}

async function readFrame(video: HTMLVideoElement, detector: Detector): Promise<Frame> {
  try {
    const codes = await detector.detect(video)
    for (const code of codes) {
      const gtin = toGtin(code.rawValue, code.format)
      if (gtin !== null) return gtin
    }
    return null
  } catch {
    return UNREADABLE_FRAME
  }
}

export function useBarcodeScanner() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<Detector | null>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const scanningRef = useRef(false)
  const mountedRef = useRef(false)
  const unreadableFramesRef = useRef(0)
  const [status, setStatus] = useState<ScannerStatus>('idle')
  const [error, setError] = useState<ScannerError | null>(null)
  const [gtin, setGtin] = useState<Gtin | null>(null)

  const releaseCamera = useCallback(() => {
    for (const track of streamRef.current?.getTracks() ?? []) track.stop()
    streamRef.current = null
  }, [])

  const fail = useCallback(
    (failure: ScannerError) => {
      scanningRef.current = false
      releaseCamera()
      setError(failure)
      setStatus('error')
    },
    [releaseCamera],
  )

  const settle = useCallback(
    (frame: Frame): boolean => {
      if (frame === UNREADABLE_FRAME) {
        unreadableFramesRef.current += 1
        const isBroken = unreadableFramesRef.current >= MAX_UNREADABLE_FRAMES
        if (isBroken) fail('reader-failed')
        return isBroken
      }
      unreadableFramesRef.current = 0
      if (frame === null) return false
      scanningRef.current = false
      navigator.vibrate?.(READ_VIBRATION_MS)
      setGtin(frame)
      setStatus('read')
      return true
    },
    [fail],
  )

  const scanFrame = useCallback(
    async function tick(): Promise<void> {
      const video = videoRef.current
      const detector = detectorRef.current
      if (!scanningRef.current || video === null || detector === null) return
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const frame = await readFrame(video, detector)
        if (!scanningRef.current || settle(frame)) return
      }
      timerRef.current = window.setTimeout(() => void tick(), SCAN_INTERVAL_MS)
    },
    [settle],
  )

  const scan = useCallback(() => {
    window.clearTimeout(timerRef.current)
    scanningRef.current = true
    unreadableFramesRef.current = 0
    setGtin(null)
    setStatus('scanning')
    void scanFrame()
  }, [scanFrame])

  const start = useCallback(async () => {
    setStatus('starting')
    setError(null)
    releaseCamera()
    try {
      const engine = await pickEngine()
      detectorRef.current = await createDetector(engine)
      streamRef.current = await openCamera(engine)
      if (!mountedRef.current) {
        releaseCamera()
        return
      }
      const video = videoRef.current
      if (video === null) throw new Error('The video element is not mounted.')
      video.srcObject = streamRef.current
      await video.play()
      scan()
    } catch (cause) {
      fail(toScannerError(cause))
    }
  }, [fail, releaseCamera, scan])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      scanningRef.current = false
      window.clearTimeout(timerRef.current)
      releaseCamera()
    }
  }, [releaseCamera])

  return { videoRef, status, error, gtin, start, scan }
}
