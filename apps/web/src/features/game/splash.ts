import type { Random } from './queue'

export type Drop = {
  readonly x: number
  readonly y: number
  readonly speedX: number
  readonly speedY: number
  readonly size: number
  readonly age: number
}

type Place = { readonly x: number; readonly y: number; readonly width: number }

export const DROP_SECONDS = 0.55

const DROP_COUNT = 8
const GRAVITY = 900

export const splashAt = ({ x, y, width }: Place, random: Random): readonly Drop[] =>
  Array.from({ length: DROP_COUNT }, (_, rank) => {
    const side = rank % 2 === 0 ? -1 : 1
    return {
      x: x + side * width * (0.2 + random() * 0.35),
      y,
      speedX: side * (30 + random() * 150),
      speedY: -90 - random() * 190,
      size: 2.5 + random() * 4,
      age: 0,
    }
  })

export const fallBack = (drops: readonly Drop[], seconds: number): readonly Drop[] =>
  drops
    .map((drop) => ({
      ...drop,
      x: drop.x + drop.speedX * seconds,
      y: drop.y + drop.speedY * seconds,
      speedY: drop.speedY + GRAVITY * seconds,
      age: drop.age + seconds,
    }))
    .filter(({ age }) => age < DROP_SECONDS)
