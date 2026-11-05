import { useCallback, useEffect, useRef, useState } from 'react'
import { toGtin, type Gtin } from '@/shared/domain/gtin'
import { createDetector, pickEngine, type Detector, type Engine } from './detector'

export type ScannerStatus = 'idle' | 'starting' | 'scanning' | 'read' | 'error'
export type ScannerError = 'camera-denied' | 'camera-missing' | 'insecure-context' | 'camera-failed'

const SCAN_INTERVAL_MS = 100
const READ_VIBRATION_MS = 60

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
  await track
    ?.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] })
    .catch(() => undefined)
  return stream
}

async function detectGtin(video: HTMLVideoElement, detector: Detector): Promise<Gtin | null> {
  const codes = await detector.detect(video).catch(() => [])
  for (const code of codes) {
    const gtin = toGtin(code.rawValue, code.format)
    if (gtin !== null) return gtin
  }
  return null
}

export function useBarcodeScanner() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<Detector | null>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const scanningRef = useRef(false)
  const [status, setStatus] = useState<ScannerStatus>('idle')
  const [error, setError] = useState<ScannerError | null>(null)
  const [gtin, setGtin] = useState<Gtin | null>(null)

  const scanFrame = useCallback(async function tick(): Promise<void> {
    const video = videoRef.current
    const detector = detectorRef.current
    if (!scanningRef.current || video === null || detector === null) return
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const found = await detectGtin(video, detector)
      if (!scanningRef.current) return
      if (found !== null) {
        scanningRef.current = false
        navigator.vibrate?.(READ_VIBRATION_MS)
        setGtin(found)
        setStatus('read')
        return
      }
    }
    timerRef.current = window.setTimeout(() => void tick(), SCAN_INTERVAL_MS)
  }, [])

  const scan = useCallback(() => {
    window.clearTimeout(timerRef.current)
    scanningRef.current = true
    setGtin(null)
    setStatus('scanning')
    void scanFrame()
  }, [scanFrame])

  const start = useCallback(async () => {
    setStatus('starting')
    setError(null)
    try {
      const engine = await pickEngine()
      detectorRef.current = await createDetector(engine)
      const stream = await openCamera(engine)
      streamRef.current = stream
      const video = videoRef.current
      if (video === null) throw new Error('The video element is not mounted.')
      video.srcObject = stream
      await video.play()
      scan()
    } catch (cause) {
      setError(toScannerError(cause))
      setStatus('error')
    }
  }, [scan])

  useEffect(
    () => () => {
      scanningRef.current = false
      window.clearTimeout(timerRef.current)
      for (const track of streamRef.current?.getTracks() ?? []) track.stop()
    },
    [],
  )

  return { videoRef, status, error, gtin, start, scan }
}
