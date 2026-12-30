import { beforeEach, describe, expect, it } from 'vitest'
import { toGtin } from '@/shared/domain/gtin'
import { createFrameJudge, type FrameJudge } from './frameJudge'
import { UNREADABLE_FRAME, type Frame } from './frames'
import type { ScannedCode } from './scannedCode'

function codeOf(value: string): ScannedCode {
  const gtin = toGtin(value, 'ean_13')
  if (gtin === null) throw new Error(`${value} is not a code.`)
  return { kind: 'beer', gtin }
}

const BEER = codeOf('2000000000015')
const OTHER_BEER = codeOf('2000000000022')
const outcomeOf = (verdict: ReturnType<FrameJudge['judge']>) =>
  verdict.kind === 'read' ? verdict.code : verdict.kind
const times = (count: number, frame: Frame) => Array.from({ length: count }, () => frame)

describe('createFrameJudge', () => {
  let judge: FrameJudge

  beforeEach(() => {
    judge = createFrameJudge()
    judge.changeEngine('zxing')
  })

  const verdictsOn = (...frames: Frame[]) => frames.map((frame) => outcomeOf(judge.judge(frame)))

  it('believes a code once enough pictures agree', () => {
    expect(verdictsOn(BEER, OTHER_BEER, BEER)).toEqual(['nothing', 'nothing', BEER])
  })

  it('asks the native reader for one more picture', () => {
    judge.changeEngine('native')
    expect(verdictsOn(BEER, BEER, BEER)).toEqual(['nothing', 'nothing', BEER])
  })

  it('gives the same beer again only once the camera has left it', () => {
    verdictsOn(BEER, BEER)
    expect(verdictsOn(...times(4, null), BEER, BEER)).not.toContain(BEER)
    expect(verdictsOn(...times(5, null), BEER, BEER)).toContain(BEER)
  })

  it('gives the same beer again once the last one is forgotten', () => {
    verdictsOn(BEER, BEER)
    judge.forgetLastRead()
    expect(verdictsOn(BEER, BEER)).toContain(BEER)
  })

  it('says that the reader is broken after ten unreadable frames in a row', () => {
    expect(verdictsOn(...times(9, UNREADABLE_FRAME), null)).not.toContain('broken')
    expect(verdictsOn(...times(10, UNREADABLE_FRAME)).at(-1)).toBe('broken')
  })

  it('counts the unreadable frames from zero in a new scan', () => {
    verdictsOn(...times(9, UNREADABLE_FRAME))
    judge.startScan()
    expect(verdictsOn(UNREADABLE_FRAME)).toEqual(['nothing'])
  })
})
