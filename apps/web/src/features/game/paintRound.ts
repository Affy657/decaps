import {
  CAP_SHAPE_SIZE,
  CRIMPED_EDGE,
  CRIMPED_FACE,
  SIDE_CAP,
  SIDE_CAP_WIDTH,
} from '@/shared/components/Cap/capShapes'
import {
  BONUS_CAPS,
  heightOf,
  isInSight,
  SCORE_SECONDS,
  type CapColor,
  type FallingCap,
  type Round,
  type Score,
} from './round'

export type Paints = Readonly<
  Record<CapColor | 'outline' | 'line' | 'bonus' | 'shadow' | 'font', string>
>

type Look = {
  readonly paints: Paints
  readonly spared: string
}

type SideCap = {
  readonly x: number
  readonly y: number
  readonly turn: number
  readonly squash: number
  readonly color: CapColor
}

const SIDE_CAP_MIDDLE = 8
const SHAKE_SWINGS = 18
const SHAKE_REACH = 6

const paths = new Map<string, Path2D>()

function pathOf(shape: string): Path2D {
  const path = paths.get(shape) ?? new Path2D(shape)
  paths.set(shape, path)
  return path
}

function placeSide(pen: CanvasRenderingContext2D, { x, y, turn, squash }: SideCap, scale: number) {
  pen.save()
  pen.translate(x, y + SIDE_CAP_MIDDLE * scale)
  pen.rotate(turn)
  pen.scale(scale * (1 + squash * 0.14), scale * (1 - squash * 0.22))
  pen.translate(-SIDE_CAP_WIDTH / 2, -SIDE_CAP_MIDDLE)
}

function paintSides(pen: CanvasRenderingContext2D, round: Round, paints: Paints) {
  const { board, loose } = round
  const shape = pathOf(SIDE_CAP)
  const scale = board.capWidth / SIDE_CAP_WIDTH
  const piled = round.pile
    .map(({ x, squash, color }, place): SideCap => ({
      x,
      y: heightOf(round, place),
      turn: 0,
      squash,
      color,
    }))
    .filter((_, place) => isInSight(round, place))
  const caps = [
    ...piled,
    ...loose.map(({ x, y, turn, color }): SideCap => ({ x, y, turn, squash: 0, color })),
  ]

  pen.fillStyle = paints.shadow
  for (const { x, y } of piled) {
    pen.fillRect(x - board.capWidth * 0.52, y + 4, board.capWidth * 1.04, board.capStep + 7)
  }
  pen.lineJoin = 'round'
  pen.strokeStyle = paints.outline
  pen.lineWidth = 7
  for (const cap of caps) {
    placeSide(pen, cap, scale)
    pen.stroke(shape)
    pen.restore()
  }
  pen.strokeStyle = paints.line
  pen.lineWidth = 1
  for (const cap of caps) {
    placeSide(pen, cap, scale)
    pen.fillStyle = paints[cap.color]
    pen.fill(shape)
    pen.stroke(shape)
    pen.restore()
  }
}

function paintCross(pen: CanvasRenderingContext2D, paints: Paints) {
  pen.strokeStyle = paints.outline
  pen.lineWidth = 13
  pen.lineCap = 'round'
  pen.beginPath()
  pen.moveTo(-19, -19)
  pen.lineTo(19, 19)
  pen.moveTo(19, -19)
  pen.lineTo(-19, 19)
  pen.stroke()
}

function paintBonus(pen: CanvasRenderingContext2D, paints: Paints, turn: number) {
  pen.rotate(-turn)
  pen.fillStyle = paints.bonus
  pen.font = `46px ${paints.font}`
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(`+${BONUS_CAPS}`, -2, 4)
}

function paintFalling(
  pen: CanvasRenderingContext2D,
  { x, y, turn, kind, color }: FallingCap,
  { capWidth, paints }: { readonly capWidth: number; readonly paints: Paints },
) {
  const size = (capWidth * 0.86) / CAP_SHAPE_SIZE
  const half = CAP_SHAPE_SIZE / 2
  const edge = pathOf(CRIMPED_EDGE)
  const fillEdge = (fallen: number, paint: string) => {
    pen.save()
    pen.translate(x, y - capWidth * 0.3 + fallen)
    pen.rotate(turn)
    pen.scale(size, size)
    pen.translate(-half, -half)
    pen.fillStyle = paint
    pen.fill(edge)
  }
  fillEdge(4, paints.shadow)
  pen.restore()
  fillEdge(0, paints.outline)
  pen.fillStyle = paints[color]
  pen.fill(pathOf(CRIMPED_FACE))
  pen.translate(half, half)
  if (kind === 'trap') paintCross(pen, paints)
  if (kind === 'bonus') paintBonus(pen, paints, turn)
  pen.restore()
}

const signed = (gain: number) => (gain > 0 ? `+${gain}` : String(gain))

function paintScore(
  pen: CanvasRenderingContext2D,
  { x, y, age, gain }: Score,
  { paints, spared }: Look,
) {
  const text = gain === 0 ? spared : signed(gain)
  const height = y - age * 60
  pen.save()
  pen.globalAlpha = Math.min(1, (SCORE_SECONDS - age) * 3)
  pen.font = `40px ${paints.font}`
  pen.textAlign = 'center'
  pen.lineJoin = 'round'
  pen.lineWidth = 10
  pen.strokeStyle = paints.outline
  pen.strokeText(text, x, height)
  pen.fillStyle = gain < 0 ? paints.trap : paints.dark
  pen.fillText(text, x, height)
  pen.restore()
}

export function paintRound(pen: CanvasRenderingContext2D, round: Round, look: Look): void {
  const { width, height, capWidth } = round.board
  const { paints } = look
  pen.clearRect(0, 0, width, height)
  pen.save()
  pen.translate(Math.sin(round.shake * SHAKE_SWINGS) * round.shake * SHAKE_REACH, 0)
  paintSides(pen, round, paints)
  for (const cap of round.falling) paintFalling(pen, cap, { capWidth, paints })
  for (const score of round.scores) paintScore(pen, score, look)
  pen.restore()
}
