import { describe, expect, it } from 'vitest'
import { framingOf } from './framing'

const PICTURE = { width: 1440, height: 1920 }
const SCREEN = { left: 0, top: 0, width: 400, height: 960 }

describe('framingOf', () => {
  it('finds in the picture the beer that the screen shows inside the outline', () => {
    const outline = { left: 100, top: 200, width: 200, height: 500 }
    const { beer } = framingOf(PICTURE, SCREEN, outline)
    expect(beer).toEqual({ left: 520, top: 400, width: 400, height: 1000 })
  })

  it('keeps some room around the beer, where the light is judged', () => {
    const outline = { left: 100, top: 200, width: 200, height: 500 }
    const { around } = framingOf(PICTURE, SCREEN, outline)
    expect(around).toEqual({ left: 270, top: 300, width: 900, height: 1200 })
  })

  it('never leaves the picture', () => {
    const outline = { left: 0, top: 0, width: 400, height: 960 }
    const { around } = framingOf(PICTURE, SCREEN, outline)
    expect(around).toEqual({ left: 0, top: 0, width: 1440, height: 1920 })
  })

  it('follows a picture wider than the screen, and a screen that starts lower', () => {
    const view = { left: 0, top: 50, width: 500, height: 500 }
    const outline = { left: 200, top: 150, width: 100, height: 300 }
    const { beer } = framingOf({ width: 2000, height: 1000 }, view, outline)
    expect(beer).toEqual({ left: 900, top: 200, width: 200, height: 600 })
  })
})
