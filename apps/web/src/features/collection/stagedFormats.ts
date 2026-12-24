import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer } from './collectedBeer'

const STAGED_COUNT = 3

type StagedFormat = { readonly format: BeerFormat; readonly scale: number }

export function stagedFormats(formats: CollectedBeer['formats']): readonly StagedFormat[] {
  const staged = formats
    .map(({ format }) => ({ format, volume: volumeOf(format) }))
    .toSorted((first, second) => first.volume - second.volume)
    .slice(-STAGED_COUNT)
  const largest = Math.max(...staged.map(({ volume }) => volume))
  return staged.map(({ format, volume }) => ({ format, scale: Math.cbrt(volume / largest) }))
}
