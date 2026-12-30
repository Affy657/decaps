import { useCallback, useEffect, useRef, useState } from 'react'
import { vibrate } from '@/shared/feedback/vibrations'
import { forgetAccess, hasFilmedBefore, isCameraAllowed } from './cameraAccess'
import { pickEngine, type Detector } from './detector'
import { createFrameJudge } from './frameJudge'
import { readFrames, type Frame } from './frames'
import { loadDetector } from './loadDetector'
import type { ScannedCode } from './scannedCode'
import { toScannerError, type ScannerError } from './scannerError'
import { useScanCamera } from './useScanCamera'

export type ScannerStatus =
  'idle' | 'starting' | 'resuming' | 'scanning' | 'stopped' | 'read' | 'error'

export function useBarcodeScanner(onRead: (code: ScannedCode) => void) {
  const detectorRef = useRef<Detector | null>(null)
  const stopReadingRef = useRef<() => void>(() => undefined)
  const visitRef = useRef(0)
  const judgeRef = useRef(createFrameJudge())
  const [status, setStatus] = useState<ScannerStatus>(() =>
    hasFilmedBefore() ? 'resuming' : 'idle',
  )
  const [error, setError] = useState<ScannerError | null>(null)
  const { videoRef, light, toggleLight, isOpen, film, release } = useScanCamera(
    status === 'scanning',
  )

  const fail = useCallback(
    (failure: ScannerError) => {
      stopReadingRef.current()
      release()
      setError(failure)
      setStatus('error')
    },
    [release],
  )

  const isSettledBy = useCallback(
    (frame: Frame): boolean => {
      const verdict = judgeRef.current.judge(frame)
      if (verdict.kind === 'nothing') return false
      if (verdict.kind === 'broken') {
        fail('reader-failed')
        return true
      }
      vibrate('read')
      videoRef.current?.pause()
      setStatus('read')
      onRead(verdict.code)
      return true
    },
    [fail, onRead, videoRef],
  )

  const beginScan = useCallback(() => {
    stopReadingRef.current()
    judgeRef.current.startScan()
    setStatus('scanning')
    if (videoRef.current === null || detectorRef.current === null) return
    stopReadingRef.current = readFrames(videoRef.current, detectorRef.current, isSettledBy)
  }, [isSettledBy, videoRef])

  const leaveCamera = useCallback(() => {
    visitRef.current += 1
    stopReadingRef.current()
    release()
  }, [release])

  const open = useCallback(async () => {
    setError(null)
    leaveCamera()
    const visit = visitRef.current
    const isStillWanted = () => visit === visitRef.current
    try {
      const engine = await pickEngine()
      detectorRef.current = await loadDetector(engine)
      judgeRef.current.changeEngine(engine)
      await film({ engine, isStillWanted, onLost: () => fail('camera-failed') })
      if (isStillWanted()) beginScan()
    } catch (cause) {
      if (!isStillWanted()) return
      const failure = toScannerError(cause)
      if (failure === 'camera-denied') forgetAccess()
      fail(failure)
    }
  }, [beginScan, fail, film, leaveCamera])

  const start = useCallback(() => {
    setStatus('starting')
    judgeRef.current.forgetLastRead()
    return open()
  }, [open])

  const resume = useCallback(() => {
    setStatus('resuming')
    void open()
  }, [open])

  const scan = useCallback(() => {
    if (!isOpen()) {
      resume()
      return
    }
    setStatus('scanning')
    videoRef.current?.play().then(beginScan, () => fail('camera-failed'))
  }, [beginScan, fail, isOpen, resume, videoRef])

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
