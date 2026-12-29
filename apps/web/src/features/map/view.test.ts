import { describe, expect, it } from 'vitest'
import { MAP_WIDTH, toMap } from './projection'
import {
  boxAround,
  fitting,
  holds,
  HOME,
  movedBy,
  onTheMap,
  onTheWay,
  toScreen,
  zoomedAt,
  type View,
} from './view'

const SIZE = { width: 400, height: 400 }
const LILLE = toMap({ latitude: 50.63, longitude: 3.06 })
const VIEW: View = { ...LILLE, scale: 0.2 }

describe('toMap', () => {
  it('puts the start of the world in its middle', () => {
    const { x, y } = toMap({ latitude: 0, longitude: 0 })
    expect([x, y]).toEqual([MAP_WIDTH / 2, MAP_WIDTH / 2])
  })

  it('keeps the poles on the map', () => {
    expect(toMap({ latitude: 90, longitude: 0 }).y).toBeGreaterThan(0)
    expect(toMap({ latitude: -90, longitude: 0 }).y).toBeLessThan(MAP_WIDTH)
  })
})

describe('the view of the map', () => {
  it('shows its center in the middle of the screen', () => {
    expect(toScreen(LILLE, VIEW, SIZE)).toEqual({ x: 200, y: 200 })
  })

  it('follows the finger', () => {
    const moved = toScreen(LILLE, movedBy(VIEW, 30, -10), SIZE)
    expect(moved.x).toBeCloseTo(230)
    expect(moved.y).toBeCloseTo(190)
  })

  it('keeps in place what is under the fingers while it zooms', () => {
    const finger = { x: 320, y: 90 }
    const zoomed = zoomedAt(VIEW, SIZE, { factor: 2, around: finger })
    expect(zoomed.scale).toBeCloseTo(0.4)
    const under = {
      x: VIEW.x + (finger.x - 200) / VIEW.scale,
      y: VIEW.y + (finger.y - 200) / VIEW.scale,
    }
    expect(toScreen(under, zoomed, SIZE).x).toBeCloseTo(finger.x)
    expect(toScreen(under, zoomed, SIZE).y).toBeCloseTo(finger.y)
  })

  it('stops zooming at the closest, and at the whole world', () => {
    expect(zoomedAt(VIEW, SIZE, { factor: 100, around: LILLE }).scale).toBe(1)
    expect(zoomedAt(VIEW, SIZE, { factor: 0.0001, around: LILLE }).scale).toBe(
      SIZE.width / MAP_WIDTH,
    )
  })

  it('never leaves the map', () => {
    const lost = onTheMap({ x: -9000, y: -9000, scale: 0.2 }, SIZE)
    expect(lost.x).toBe(1000)
    expect(lost.y).toBeGreaterThan(0)
    expect(onTheMap({ x: 0, y: 0, scale: 0.00001 }, SIZE)).toMatchObject({
      x: MAP_WIDTH / 2,
      scale: SIZE.width / MAP_WIDTH,
    })
  })

  it('fits what it has to show, without getting too close to a single town', () => {
    const fitted = fitting(HOME, SIZE)
    for (const [x, y] of [
      [HOME.left, HOME.top],
      [HOME.right, HOME.bottom],
    ] as const) {
      const corner = toScreen({ x, y }, fitted, SIZE)
      expect(corner.x).toBeGreaterThanOrEqual(0)
      expect(corner.x).toBeLessThanOrEqual(SIZE.width)
      expect(corner.y).toBeGreaterThanOrEqual(0)
      expect(corner.y).toBeLessThanOrEqual(SIZE.height)
    }
    expect(fitting(boxAround([LILLE]), SIZE)).toMatchObject({ x: LILLE.x, scale: 0.4 })
  })

  it('knows what is at home', () => {
    expect(holds(HOME, LILLE)).toBe(true)
    expect(holds(HOME, toMap({ latitude: 35.7, longitude: 139.7 }))).toBe(false)
  })

  it('travels from one view to the other', () => {
    const tokyo = { ...toMap({ latitude: 35.7, longitude: 139.7 }), scale: 0.1 }
    expect(onTheWay(VIEW, tokyo, 0)).toEqual(VIEW)
    expect(onTheWay(VIEW, tokyo, 1).x).toBeCloseTo(tokyo.x)
    expect(onTheWay(VIEW, tokyo, 1).scale).toBeCloseTo(0.1)
    expect(onTheWay(VIEW, movedBy(VIEW, 10, 0), 1 / 2).x).toBeCloseTo(VIEW.x - 25)
  })
})
