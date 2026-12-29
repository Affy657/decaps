import { useCallback, useEffect, useRef, useState } from 'react'
import { onCameraLost, openBackCamera, stopCamera } from '@/shared/camera'
import { vibrate } from '@/shared/feedback/vibrations'
import { currentSimulation } from '@/shared/simulation/simulation'
import { useLight } from '@/shared/useLight'
import { startAgreement } from './agreement'
import { forgetAccess, hasFilmedBefore, isCameraAllowed, rememberAccess } from './cameraAccess'
import { createDetector, pickEngine, type Detector, type Engine } from './detector'
import { simulatedDetector } from './simulatedDetector'
import { firstUsefulCode, isSameCode, type ScannedCode } from './scannedCode'

export type ScannerStatus =
  'idle' | 'starting' | 'resuming' | 'scanning' | 'stopped' | 'read' | 'error'
export type ScannerError =
  | 'camera-denied'
  | 'camera-missing'
  | 'insecure-context'
  | 'camera-failed'
  | 'reader-failed'
  | 'reader-not-loaded'

const SCAN_INTERVAL_MS = 100
const MAX_UNREADABLE_FRAMES = 10
const EMPTY_FRAMES_AFTER_LEAVING = 5
const PICTURE_SIZES: Record<Engine, { readonly width: number; readonly height: number }> = {
  native: { width: 1280, height: 720 },
  zxing: { width: 1920, height: 1080 },
}
const UNREADABLE_FRAME = Symbol('unreadable frame')

type Frame = ScannedCode | null | typeof UNREADABLE_FRAME

class ReaderNotLoaded extends Error {}

async function loadDetector(engine: Engine): Promise<Detector> {
  const code = currentSimulation()?.simulation.scannedCode ?? null
  if (code !== null) return simulatedDetector(code)
  try {
    return await createDetector(engine)
  } catch (cause) {
    throw new ReaderNotLoaded('The reader did not load.', { cause })
  }
}

function toScannerError(cause: unknown): ScannerError {
  if (cause instanceof ReaderNotLoaded) return 'reader-not-loaded'
  if (!('mediaDevices' in navigator)) return 'insecure-context'
  if (cause instanceof DOMException && cause.name === 'NotAllowedError') return 'camera-denied'
  if (cause instanceof DOMException && cause.name === 'NotFoundError') return 'camera-missing'
  return 'camera-failed'
}

async function readFrame(video: HTMLVideoElement, detector: Detector): Promise<Frame> {
  try {
    return firstUsefulCode(await detector.detect(video))
  } catch {
    return UNREADABLE_FRAME
  }
}

export function useBarcodeScanner(onRead: (code: ScannedCode) => void) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<Detector | null>(null)
  const timerRef = useRef<number | undefined>(undefined)
  const scanningRef = useRef(false)
  const visitRef = useRef(0)
  const lastReadRef = useRef<ScannedCode | null>(null)
  const agreementRef = useRef(startAgreement('native'))
  const emptyFramesRef = useRef(0)
  const unreadableFramesRef = useRef(0)
  const [status, setStatus] = useState<ScannerStatus>(() =>
    hasFilmedBefore() ? 'resuming' : 'idle',
  )
  const [error, setError] = useState<ScannerError | null>(null)
  const { light, connect: connectLight, toggle: toggleLight } = useLight(status === 'scanning')

  const isNewCode = useCallback((frame: ScannedCode | null): frame is ScannedCode => {
    emptyFramesRef.current = frame === null ? emptyFramesRef.current + 1 : 0
    if (emptyFramesRef.current >= EMPTY_FRAMES_AFTER_LEAVING) {
      lastReadRef.current = null
      agreementRef.current.startAgain()
    }
    if (frame === null || isSameCode(frame, lastReadRef.current)) return false
    if (!agreementRef.current.isReachedBy(frame)) return false
    lastReadRef.current = frame
    agreementRef.current.startAgain()
    return true
  }, [])

  const releaseCamera = useCallback(() => {
    stopCamera(streamRef.current)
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
      if (!isNewCode(frame)) return false
      scanningRef.current = false
      vibrate('read')
      videoRef.current?.pause()
      setStatus('read')
      onRead(frame)
      return true
    },
    [fail, isNewCode, onRead],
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

  const beginScan = useCallback(() => {
    window.clearTimeout(timerRef.current)
    scanningRef.current = true
    unreadableFramesRef.current = 0
    setStatus('scanning')
    void scanFrame()
  }, [scanFrame])

  const leaveCamera = useCallback(() => {
    visitRef.current += 1
    scanningRef.current = false
    window.clearTimeout(timerRef.current)
    releaseCamera()
  }, [releaseCamera])

  const open = useCallback(async () => {
    setError(null)
    leaveCamera()
    const visit = visitRef.current
    try {
      const engine = await pickEngine()
      detectorRef.current = await loadDetector(engine)
      agreementRef.current = startAgreement(engine)
      const stream = await openBackCamera(PICTURE_SIZES[engine])
      if (visit !== visitRef.current) {
        stopCamera(stream)
        return
      }
      rememberAccess()
      streamRef.current = stream
      connectLight(stream)
      onCameraLost(stream, () => {
        if (stream === streamRef.current) fail('camera-failed')
      })
      const video = videoRef.current
      if (video === null) throw new Error('The video element is not mounted.')
      video.srcObject = stream
      await video.play()
      if (visit === visitRef.current) beginScan()
    } catch (cause) {
      if (visit !== visitRef.current) return
      const failure = toScannerError(cause)
      if (failure === 'camera-denied') forgetAccess()
      fail(failure)
    }
  }, [beginScan, connectLight, fail, leaveCamera])

  const start = useCallback(() => {
    setStatus('starting')
    lastReadRef.current = null
    return open()
  }, [open])

  const resume = useCallback(() => {
    setStatus('resuming')
    void open()
  }, [open])

  const scan = useCallback(() => {
    if (streamRef.current === null) {
      resume()
      return
    }
    setStatus('scanning')
    videoRef.current?.play().then(beginScan, () => fail('camera-failed'))
  }, [beginScan, fail, resume])

  const stop = useCallback(() => {
    leaveCamera()
    setError(null)
    setStatus('stopped')
  }, [leaveCamera])

  useEffect(() => {
    const visit = visitRef.current
    void isCameraAllowed().then((isAllowed) => {
      if (isAllowed && visit === visitRef.current) resume()
    })
  }, [resume])

  useEffect(() => leaveCamera, [leaveCamera])

  return { videoRef, status, error, light, toggleLight, start, scan, stop }
}
