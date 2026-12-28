import { describe, expect, it } from 'vitest'
import { FORMAT_SHAPES, handleOutline, type Bottle } from './formatShapes'

describe('handleOutline', () => {
  it('ends inside the body of a growler, below its shoulder', () => {
    const growler = FORMAT_SHAPES.growler189 as Bottle
    const path = handleOutline(growler)
    const [, end] = /V([\d.]+)$/.exec(path) ?? []
    const shoulderEnd = growler.height * (growler.shoulderTop + 0.22)
    expect(Number(end)).toBeGreaterThan(shoulderEnd)
  })
})
