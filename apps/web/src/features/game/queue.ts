import type { BeerColor } from '@/shared/domain/beer'

export type Random = () => number

export const QUEUE_COLORS = [
  'blonde',
  'white',
  'amber',
  'black',
] as const satisfies readonly BeerColor[]
export type QueueColor = (typeof QUEUE_COLORS)[number]

export const QUEUE_LENGTH = 5

const FIRST_COLOR: QueueColor = 'blonde'

const pickOther = (taken: readonly QueueColor[], random: Random): QueueColor => {
  const others = QUEUE_COLORS.filter((color) => !taken.includes(color))
  return others[Math.floor(random() * others.length)] ?? FIRST_COLOR
}

const lengthen = (queue: readonly QueueColor[], random: Random): readonly QueueColor[] => [
  ...queue,
  pickOther(queue.slice(-1), random),
]

export const startQueue = (random: Random): readonly QueueColor[] =>
  Array.from({ length: QUEUE_LENGTH }).reduce<readonly QueueColor[]>(
    (queue) => lengthen(queue, random),
    [],
  )

export const moveOn = (queue: readonly QueueColor[], random: Random): readonly QueueColor[] =>
  lengthen(queue.slice(1), random)

export function rowWith(
  wanted: QueueColor,
  capCount: number,
  random: Random,
): readonly QueueColor[] {
  const strangers: QueueColor[] = []
  while (strangers.length < capCount - 1) strangers.push(pickOther([wanted, ...strangers], random))
  return strangers.toSpliced(Math.floor(random() * capCount), 0, wanted)
}
