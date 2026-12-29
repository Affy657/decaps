import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE } from '@/shared/components/Cap/capShapes'
import type { Paints } from './paintRound'
import { pathOf } from './pathOf'
import type { FallingCap, Round } from './round'
import { SURPRISE_SECONDS, type Gift } from './surprises'

const ICON_SIZE = 24
const ICON_SCALE = 2.25
const SWING = 0.3
const LASTING_SIZE = 44
const RING = 27
const RING_MARGIN = 38
const RING_STEP = 64
const FIRST_RING_SHARE = 0.2
const LASTING = ['magnet', 'slow'] as const

type Layer = {
  readonly shape: string
  readonly paint: 'dark' | 'trap'
  readonly line: number | null
}

const ICONS: Readonly<Record<Gift, readonly Layer[]>> = {
  magnet: [
    { shape: 'M6.5 3.5v9a5.5 5.5 0 0 0 11 0v-9', paint: 'trap', line: 5 },
    { shape: 'M6.5 3.5v3.5M17.5 3.5v3.5', paint: 'dark', line: 5 },
  ],
  slow: [
    { shape: 'M10 2h4M12 14l3-3M20 14A8 8 0 1 1 4 14A8 8 0 1 1 20 14', paint: 'dark', line: 2.4 },
  ],
  heart: [
    {
      shape:
        'M12 20.5C5 15.5 2.5 12 2.5 8.3 2.5 5.5 4.6 3.5 7.2 3.5c2 0 3.7 1 4.8 2.8 1.1-1.8 2.8-2.8 4.8-2.8 2.6 0 4.7 2 4.7 4.8 0 3.7-2.5 7.2-9.5 12.2Z',
      paint: 'trap',
      line: null,
    },
  ],
}

type Place = { readonly x: number; readonly y: number; readonly turn: number }

function paintGiftAt(
  pen: CanvasRenderingContext2D,
  { x, y, turn }: Place,
  { gift, size, paints }: { readonly gift: Gift; readonly size: number; readonly paints: Paints },
) {
  const middle = CAP_SHAPE_SIZE / 2
  pen.save()
  pen.translate(x, y)
  pen.rotate(turn)
  pen.scale(size / CAP_SHAPE_SIZE, size / CAP_SHAPE_SIZE)
  pen.translate(-middle, -middle)
  pen.fillStyle = paints.dark
  pen.fill(pathOf(CRIMPED_EDGE))
  pen.fillStyle = paints.outline
  pen.fill(pathOf(CRIMPED_FACE))
  const corner = middle - (ICON_SIZE * ICON_SCALE) / 2
  pen.translate(corner, corner)
  pen.scale(ICON_SCALE, ICON_SCALE)
  for (const { shape, paint, line } of ICONS[gift]) {
    if (line === null) {
      pen.fillStyle = paints[paint]
      pen.fill(pathOf(shape))
    } else {
      pen.strokeStyle = paints[paint]
      pen.lineWidth = line
      pen.stroke(pathOf(shape))
    }
  }
  pen.restore()
}

export function paintGift(
  pen: CanvasRenderingContext2D,
  { x, y, turn }: FallingCap,
  {
    gift,
    capWidth,
    paints,
  }: { readonly gift: Gift; readonly capWidth: number; readonly paints: Paints },
): void {
  const place = { x, y: y - capWidth * 0.3, turn: Math.sin(turn * 2) * SWING }
  paintGiftAt(pen, place, { gift, size: capWidth * 0.95, paints })
}

export function paintLastingGifts(
  pen: CanvasRenderingContext2D,
  round: Round,
  paints: Paints,
): void {
  const { board } = round
  const x = board.left + board.playWidth - RING_MARGIN
  LASTING.filter((gift) => round[gift] > 0).forEach((gift, rank) => {
    const y = board.height * FIRST_RING_SHARE + rank * RING_STEP
    paintGiftAt(pen, { x, y, turn: 0 }, { gift, size: LASTING_SIZE, paints })
    pen.save()
    pen.strokeStyle = paints.text
    pen.lineWidth = 5
    pen.lineCap = 'round'
    pen.beginPath()
    const start = -Math.PI / 2
    pen.arc(x, y, RING, start, start + (round[gift] / SURPRISE_SECONDS) * Math.PI * 2)
    pen.stroke()
    pen.restore()
  })
}
