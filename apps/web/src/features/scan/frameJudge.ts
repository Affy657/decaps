import { startAgreement } from './agreement'
import type { Engine } from './detector'
import { UNREADABLE_FRAME, type Frame } from './frames'
import { isSameCode, type ScannedCode } from './scannedCode'

const MAX_UNREADABLE_FRAMES = 10
const EMPTY_FRAMES_AFTER_LEAVING = 5

type Verdict =
  | { readonly kind: 'read'; readonly code: ScannedCode }
  | { readonly kind: 'nothing' }
  | { readonly kind: 'broken' }

const NOTHING: Verdict = { kind: 'nothing' }
const BROKEN: Verdict = { kind: 'broken' }

export type FrameJudge = {
  readonly changeEngine: (engine: Engine) => void
  readonly forgetLastRead: () => void
  readonly startScan: () => void
  readonly judge: (frame: Frame) => Verdict
}

export function createFrameJudge(): FrameJudge {
  let agreement = startAgreement('native')
  let lastRead: ScannedCode | null = null
  let emptyFrames = 0
  let unreadableFrames = 0

  function isNewCode(frame: ScannedCode | null): frame is ScannedCode {
    emptyFrames = frame === null ? emptyFrames + 1 : 0
    if (emptyFrames >= EMPTY_FRAMES_AFTER_LEAVING) {
      lastRead = null
      agreement.startAgain()
    }
    return frame !== null && !isSameCode(frame, lastRead) && agreement.isReachedBy(frame)
  }

  return {
    changeEngine: (engine) => {
      agreement = startAgreement(engine)
    },
    forgetLastRead: () => {
      lastRead = null
    },
    startScan: () => {
      unreadableFrames = 0
    },
    judge: (frame) => {
      if (frame === UNREADABLE_FRAME) {
        unreadableFrames += 1
        return unreadableFrames >= MAX_UNREADABLE_FRAMES ? BROKEN : NOTHING
      }
      unreadableFrames = 0
      if (!isNewCode(frame)) return NOTHING
      lastRead = frame
      agreement.startAgain()
      return { kind: 'read', code: frame }
    },
  }
}
