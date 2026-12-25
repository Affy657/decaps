import { volumeOf, type BeerFormat } from '@/shared/domain/format'

const STAGED_COUNT = 3

type StagedFormat = { readonly format: BeerFormat; readonly scale: number }

type Formats = readonly { readonly format: BeerFormat }[]

export function openedFormat(formats: Formats): BeerFormat | undefined {
  const staged = stagedFormats(formats).map(({ format }) => format)
  const shownOnTheTile = formats[0]?.format
  return staged.find((format) => format === shownOnTheTile) ?? staged[0]
}

export function stagedFormats(formats: Formats): readonly StagedFormat[] {
  const staged = formats
    .map(({ format }) => ({ format, volume: volumeOf(format) }))
    .toSorted((first, second) => first.volume - second.volume)
    .slice(-STAGED_COUNT)
  const largest = Math.max(...staged.map(({ volume }) => volume))
  return staged.map(({ format, volume }) => ({ format, scale: Math.cbrt(volume / largest) }))
}
