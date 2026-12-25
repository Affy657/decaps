import { encode } from 'uqr'

export const EYE_SIZE = 7
const MARK_SHARE = 0.13

type Place = { readonly x: number; readonly y: number }
type IsDrawn = (x: number, y: number) => boolean

const isInEye = (eye: Place, x: number, y: number) =>
  x >= eye.x && x < eye.x + EYE_SIZE && y >= eye.y && y < eye.y + EYE_SIZE

function outlineOf({ x, y }: Place, isDrawn: IsDrawn): string {
  const [up, right, down, left] = [
    isDrawn(x, y - 1),
    isDrawn(x + 1, y),
    isDrawn(x, y + 1),
    isDrawn(x - 1, y),
  ]
  return [
    `M${x} ${y + 0.5}`,
    up || left ? 'v-.5h.5' : 'a.5 .5 0 0 1 .5-.5',
    up || right ? 'h.5v.5' : 'a.5 .5 0 0 1 .5 .5',
    down || right ? 'v.5h-.5' : 'a.5 .5 0 0 1-.5 .5',
    down || left ? 'h-.5v-.5' : 'a.5 .5 0 0 1-.5-.5',
    'z',
  ].join('')
}

export function drawQrCode(value: string) {
  const { data, size } = encode(value, { border: 0, ecc: 'Q', boostEcc: true })
  const eyes: readonly Place[] = [
    { x: 0, y: 0 },
    { x: size - EYE_SIZE, y: 0 },
    { x: 0, y: size - EYE_SIZE },
  ]
  const mark = { center: size / 2, radius: size * MARK_SHARE }
  const isUnderMark = (x: number, y: number) =>
    Math.hypot(x + 0.5 - mark.center, y + 0.5 - mark.center) < mark.radius
  const isDrawn: IsDrawn = (x, y) =>
    data[y]?.[x] === true && !isUnderMark(x, y) && !eyes.some((eye) => isInEye(eye, x, y))
  const modules = data
    .flatMap((row, y) => row.map((_, x) => ({ x, y })))
    .filter(({ x, y }) => isDrawn(x, y))
    .map((place) => outlineOf(place, isDrawn))
    .join('')
  return { size, eyes, mark, modules }
}
