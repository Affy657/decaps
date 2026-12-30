import type { Detector } from './detector'
import { firstUsefulCode, type ScannedCode } from './scannedCode'

const SCAN_INTERVAL_MS = 100
export const UNREADABLE_FRAME = Symbol('unreadable frame')

export type Frame = ScannedCode | null | typeof UNREADABLE_FRAME

async function readFrame(video: HTMLVideoElement, detector: Detector): Promise<Frame> {
  try {
    return firstUsefulCode(await detector.detect(video))
  } catch {
    return UNREADABLE_FRAME
  }
}

export function readFrames(
  video: HTMLVideoElement,
  detector: Detector,
  isSettledBy: (frame: Frame) => boolean,
): () => void {
  let isStopped = false
  let timer: number | undefined
  async function tick(): Promise<void> {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const frame = await readFrame(video, detector)
      if (isStopped || isSettledBy(frame)) return
    }
    timer = window.setTimeout(() => void tick(), SCAN_INTERVAL_MS)
  }
  void tick()
  return () => {
    isStopped = true
    window.clearTimeout(timer)
  }
}
