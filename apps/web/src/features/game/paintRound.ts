import {
  CAP_SHAPE_SIZE,
  CRIMPED_EDGE,
  CRIMPED_FACE,
  SIDE_CAP,
  SIDE_CAP_WIDTH,
} from '@/shared/components/Cap/capShapes'
import { paintGift, paintLastingGifts } from './paintGift'
import { pathOf } from './pathOf'
import {
  BONUS_CAPS,
  FIRST_CAP,
  heightOf,
  isInSight,
  SCORE_SECONDS,
  type Board,
  type CapColor,
  type FallingCap,
  type Round,
  type Score,
} from './round'
import { isGift, type Gift } from './surprises'

export type Paints = Readonly<
  Record<CapColor | 'outline' | 'line' | 'text' | 'bonus' | 'shadow' | 'font', string>
>

export type Words = Readonly<Record<'spared' | 'beaten' | 'record' | 'shower' | Gift, string>>

type Look = {
  readonly paints: Paints
  readonly words: Words
  readonly showsRecord: boolean
}

type SideCap = {
  readonly x: number
  readonly y: number
  readonly turn: number
  readonly squash: number
  readonly color: CapColor
  readonly isCovered: boolean
}

const SIDE_CAP_MIDDLE = 8
const GAP_ABOVE = [8, -3, SIDE_CAP_WIDTH - 16, 4] as const
const SHAKE_SWINGS = 18
const SHAKE_REACH = 6
const LETTER_WIDTH = 13
const RECORD_MARGIN = 14
const RECORD_DASHES = [10, 8]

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
      isCovered: place < round.pile.length - 1,
    }))
    .filter((_, place) => isInSight(round, place))
  const caps = [
    ...piled,
    ...loose.map(({ x, y, turn, color }): SideCap => ({
      x,
      y,
      turn,
      squash: 0,
      color,
      isCovered: false,
    })),
  ]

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
    if (cap.isCovered) pen.fillRect(...GAP_ABOVE)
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
  cap: FallingCap,
  { capWidth, paints }: { readonly capWidth: number; readonly paints: Paints },
) {
  const { x, y, turn, kind, color } = cap
  if (isGift(kind)) {
    paintGift(pen, cap, { gift: kind, capWidth, paints })
    return
  }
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

function paintRecordLine(pen: CanvasRenderingContext2D, round: Round, { paints, words }: Look) {
  const { board, record } = round
  const y = heightOf(round, record - 1)
  if (record === FIRST_CAP || y < 0 || y > board.height) return
  const left = board.left + RECORD_MARGIN
  pen.save()
  pen.strokeStyle = paints.text
  pen.globalAlpha = 0.5
  pen.lineWidth = 2
  pen.setLineDash(RECORD_DASHES)
  pen.beginPath()
  pen.moveTo(left, y)
  pen.lineTo(board.left + board.playWidth - RECORD_MARGIN, y)
  pen.stroke()
  pen.globalAlpha = 1
  pen.font = `18px ${paints.font}`
  pen.fillStyle = paints.text
  pen.fillText(words.record, left, y - 8)
  pen.restore()
}

function textOf(gain: Score['gain'], words: Words): string {
  if (gain === 'record') return words.beaten
  if (gain === 0) return words.spared
  if (typeof gain === 'string') return words[gain]
  return gain > 0 ? `+${gain}` : String(gain)
}

function paintScore(
  pen: CanvasRenderingContext2D,
  { x, y, age, gain }: Score,
  { board, look }: { readonly board: Board; readonly look: Look },
) {
  const { paints, words } = look
  const text = textOf(gain, words)
  const reach = text.length * LETTER_WIDTH + RECORD_MARGIN
  const middle = Math.max(board.left + reach, Math.min(board.left + board.playWidth - reach, x))
  const height = y - age * 60
  pen.save()
  pen.globalAlpha = Math.min(1, (SCORE_SECONDS - age) * 3)
  pen.font = `40px ${paints.font}`
  pen.textAlign = 'center'
  pen.lineJoin = 'round'
  pen.lineWidth = 10
  pen.strokeStyle = paints.outline
  pen.strokeText(text, middle, height)
  pen.fillStyle = typeof gain === 'number' && gain < 0 ? paints.trap : paints.dark
  pen.fillText(text, middle, height)
  pen.restore()
}

export function paintRound(pen: CanvasRenderingContext2D, round: Round, look: Look): void {
  const { width, height, capWidth } = round.board
  const { paints } = look
  pen.clearRect(0, 0, width, height)
  pen.save()
  pen.translate(Math.sin(round.shake * SHAKE_SWINGS) * round.shake * SHAKE_REACH, 0)
  if (look.showsRecord) paintRecordLine(pen, round, look)
  paintSides(pen, round, paints)
  paintLastingGifts(pen, round, paints)
  for (const cap of round.falling) paintFalling(pen, cap, { capWidth, paints })
  for (const score of round.scores) paintScore(pen, score, { board: round.board, look })
  pen.restore()
}
