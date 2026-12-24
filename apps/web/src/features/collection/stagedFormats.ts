import { volumeOf, type BeerFormat } from '@/shared/domain/format'

const STAGED_COUNT = 3

type StagedFormat = { readonly format: BeerFormat; readonly scale: number }

export function stagedFormats(
  formats: readonly { readonly format: BeerFormat }[],
): readonly StagedFormat[] {
  const staged = formats
    .map(({ format }) => ({ format, volume: volumeOf(format) }))
    .toSorted((first, second) => first.volume - second.volume)
    .slice(-STAGED_COUNT)
  const largest = Math.max(...staged.map(({ volume }) => volume))
  return staged.map(({ format, volume }) => ({ format, scale: Math.cbrt(volume / largest) }))
}
