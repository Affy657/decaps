import { describe, expect, it } from 'vitest'
import { drawQrCode } from './qrDrawing'

const LINK = 'https://decaps.web.app/Adrien'
const INVITATION = `${LINK}?invitation=a-secret-code-that-is-rather-long`

const startsOf = (modules: string) =>
  [...modules.matchAll(/M(?<x>\d+) (?<y>[\d.]+)/g)].map(({ groups }) => ({
    x: Number(groups?.x),
    y: Number(groups?.y) - 0.5,
  }))

describe('drawQrCode', () => {
  it('gives the same drawing for the same link, and another for another link', () => {
    expect(drawQrCode(LINK)).toEqual(drawQrCode(LINK))
    expect(drawQrCode(LINK).modules).not.toBe(drawQrCode(`${LINK}e`).modules)
  })

  it('takes more modules for a longer link', () => {
    expect(drawQrCode(INVITATION).size).toBeGreaterThan(drawQrCode(LINK).size)
  })

  it('leaves the three corners to the eyes', () => {
    const { size, eyes, modules } = drawQrCode(LINK)
    expect(eyes).toEqual([
      { x: 0, y: 0 },
      { x: size - 7, y: 0 },
      { x: 0, y: size - 7 },
    ])
    const inAnEye = startsOf(modules).filter((module) =>
      eyes.some(
        ({ x, y }) => module.x >= x && module.x < x + 7 && module.y >= y && module.y < y + 7,
      ),
    )
    expect(inAnEye).toEqual([])
  })

  it.each([LINK, INVITATION])('hides less than a tenth of the modules of %s', (link) => {
    const { size, mark, modules } = drawQrCode(link)
    const hidden = startsOf(modules).filter(
      ({ x, y }) => Math.hypot(x + 0.5 - mark.center, y + 0.5 - mark.center) < mark.radius,
    )
    expect(hidden).toEqual([])
    expect(mark.center).toBe(size / 2)
    expect((Math.PI * (mark.radius + 1) ** 2) / size ** 2).toBeLessThan(0.1)
  })

  it('joins the modules that touch and rounds the others', () => {
    const { modules } = drawQrCode(LINK)
    const shapes = modules.split('z').filter((shape) => shape !== '')
    const corners = new Set(shapes.map((shape) => shape.split('a').length - 1))
    expect(corners).toContain(0)
    expect(corners).toContain(4)
  })
})
