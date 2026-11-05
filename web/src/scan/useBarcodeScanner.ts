import { useCallback, useEffect, useRef, useState } from 'react'
import { createDetector, pickEngine, type DetectedCode, type Detector, type Engine } from './detector'
import { toGtin } from './gtin'

export type ScanRead = { gtin: string; rawValue: string; format: string; durationMs: number }

export type ScanDiagnostic = { frames: number; averageFrameMs: number; size: string; lastError: string | null }

export type ScannerStatus = 'idle' | 'starting' | 'scanning' | 'read' | 'error'

const SCAN_INTERVAL_MS = 100

function cameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return 'Autorise la caméra pour scanner.'
  }
  if (error instanceof DOMException && error.name === 'NotFoundError') {
    return 'Aucune caméra trouvée.'
  }
  return error instanceof Error ? error.message : 'La caméra ne démarre pas.'
}

async function openCamera(engine: Engine): Promise<MediaStream> {
  if (navigator.mediaDevices === undefined) {
    throw new Error('La caméra demande une adresse en https.')
  }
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

export function useBarcodeScanner(forcedEngine: Engine | null) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<Detector | null>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const scanningRef = useRef(false)
  const startedAtRef = useRef(0)
  const [status, setStatus] = useState<ScannerStatus>('idle')
  const [engine, setEngine] = useState<Engine | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reads, setReads] = useState<ScanRead[]>([])
  const [diagnostic, setDiagnostic] = useState<ScanDiagnostic>({ frames: 0, averageFrameMs: 0, size: '', lastError: null })
  const frameStatsRef = useRef({ frames: 0, totalMs: 0 })

  const detectFrame = useCallback(async (video: HTMLVideoElement, detector: Detector): Promise<DetectedCode[]> => {
    const stats = frameStatsRef.current
    const startedAt = performance.now()
    let lastError: string | null = null
    let codes: DetectedCode[] = []
    try {
      codes = await detector.detect(video)
    } catch (cause) {
      lastError = cause instanceof Error ? `${cause.name} : ${cause.message}` : String(cause)
    }
    stats.frames += 1
    stats.totalMs += performance.now() - startedAt
    if (stats.frames % 5 === 0 || lastError !== null) {
      setDiagnostic({
        frames: stats.frames,
        averageFrameMs: Math.round(stats.totalMs / stats.frames),
        size: `${video.videoWidth} x ${video.videoHeight}`,
        lastError,
      })
    }
    return codes
  }, [])

  const scanFrame = useCallback(async function tick(): Promise<void> {
    const video = videoRef.current
    const detector = detectorRef.current
    if (!scanningRef.current || video === null || detector === null) return
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const codes = await detectFrame(video, detector)
      if (!scanningRef.current) return
      for (const code of codes) {
        const gtin = toGtin(code.rawValue, code.format)
        if (gtin === null) continue
        scanningRef.current = false
        navigator.vibrate?.(60)
        const durationMs = Math.round(performance.now() - startedAtRef.current)
        setReads(previous => [{ gtin, rawValue: code.rawValue, format: code.format, durationMs }, ...previous])
        setStatus('read')
        return
      }
    }
    timerRef.current = window.setTimeout(() => void tick(), SCAN_INTERVAL_MS)
  }, [detectFrame])

  const scan = useCallback(() => {
    window.clearTimeout(timerRef.current)
    scanningRef.current = true
    startedAtRef.current = performance.now()
    setStatus('scanning')
    void scanFrame()
  }, [scanFrame])

  const start = useCallback(async () => {
    setStatus('starting')
    setError(null)
    try {
      const pickedEngine = await pickEngine(forcedEngine)
      detectorRef.current = createDetector(pickedEngine)
      setEngine(pickedEngine)
      const stream = await openCamera(pickedEngine)
      streamRef.current = stream
      const video = videoRef.current
      if (video === null) throw new Error("L'écran de scan n'est pas prêt.")
      video.srcObject = stream
      await video.play()
      scan()
    } catch (cause) {
      setError(cameraErrorMessage(cause))
      setStatus('error')
    }
  }, [forcedEngine, scan])

  useEffect(
    () => () => {
      scanningRef.current = false
      window.clearTimeout(timerRef.current)
      streamRef.current?.getTracks().forEach(track => track.stop())
    },
    [],
  )

  return { videoRef, status, engine, error, reads, diagnostic, start, scan }
}
