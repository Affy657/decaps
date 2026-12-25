import type { Brand } from './brand'

export type Intensity = Brand<number, 'Intensity'>

export const FLAVORS = ['bitter', 'sweet', 'sour', 'fruity', 'roasted'] as const
export type Flavor = (typeof FLAVORS)[number]
export type Taste = Readonly<Record<Flavor, Intensity | null>>

export const MAX_INTENSITY = 5

function isIntensity(value: number): value is Intensity {
  return Number.isInteger(value) && value >= 1 && value <= MAX_INTENSITY
}

export const INTENSITIES: readonly Intensity[] = Array.from(
  { length: MAX_INTENSITY },
  (_, index) => index + 1,
).filter(isIntensity)

export const toIntensity = (value: number): Intensity | null => (isIntensity(value) ? value : null)

const intensityOf = (noted: number | null) => (noted === null ? null : toIntensity(noted))

export function toTaste(noted: Readonly<Record<Flavor, number | null>>): Taste {
  return {
    bitter: intensityOf(noted.bitter),
    sweet: intensityOf(noted.sweet),
    sour: intensityOf(noted.sour),
    fruity: intensityOf(noted.fruity),
    roasted: intensityOf(noted.roasted),
  }
}

export const UNKNOWN_TASTE: Taste = {
  bitter: null,
  sweet: null,
  sour: null,
  fruity: null,
  roasted: null,
}

export const isSameTaste = (one: Taste, other: Taste) =>
  FLAVORS.every((flavor) => one[flavor] === other[flavor])

export const isUnknownTaste = (taste: Taste) => isSameTaste(taste, UNKNOWN_TASTE)
