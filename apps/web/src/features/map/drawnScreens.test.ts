import { describe, expect, it } from 'vitest'
import { coversScreen } from './drawnScreens'

const SIZE = { width: 400, height: 400 }
const DRAWN = { x: 20_000, y: 14_000, scale: 0.1 }

describe('coversScreen', () => {
  it.each([
    ['the same place', DRAWN, true],
    ['half a screen away', { ...DRAWN, x: 22_000 }, true],
    ['farther than what is drawn', { ...DRAWN, x: 22_010 }, false],
    ['farther down than what is drawn', { ...DRAWN, y: 16_010 }, false],
    ['closer', { ...DRAWN, scale: 0.2 }, true],
    ['twice as far', { ...DRAWN, scale: 0.05 }, true],
    ['from too far', { ...DRAWN, scale: 0.04 }, false],
  ])('knows whether the drawing fills the screen from %s', (_, view, isCovered) => {
    expect(coversScreen(DRAWN, view, SIZE)).toBe(isCovered)
  })
})
