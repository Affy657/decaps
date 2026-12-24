import type { BeerColor, BeerStyle } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'

export type CollectedFormat = {
  readonly format: BeerFormat
  readonly volumeCentiliters: number
  readonly scannedAt: string
}

export type CollectedBeer = {
  readonly id: string
  readonly name: string
  readonly color: BeerColor
  readonly style: BeerStyle | null
  readonly alcoholByVolume: number | null
  readonly rating: Rating | null
  readonly liked: boolean
  readonly formats: readonly [CollectedFormat, ...CollectedFormat[]]
}

export type Collection = {
  readonly level: number
  readonly remainingExperience: number
  readonly beers: readonly CollectedBeer[]
}
