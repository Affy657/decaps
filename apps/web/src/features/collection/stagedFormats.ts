import type { CollectedBeer, CollectedFormat } from './collectedBeer'

const STAGED_COUNT = 3

type StagedFormat = Pick<CollectedFormat, 'format' | 'volumeCentiliters'> & {
  readonly scale: number
}

export function stagedFormats(formats: CollectedBeer['formats']): readonly StagedFormat[] {
  const staged = formats
    .toSorted((first, second) => first.volumeCentiliters - second.volumeCentiliters)
    .slice(-STAGED_COUNT)
  const largest = Math.max(...staged.map(({ volumeCentiliters }) => volumeCentiliters))
  return staged.map(({ format, volumeCentiliters }) => ({
    format,
    volumeCentiliters,
    scale: Math.cbrt(volumeCentiliters / largest),
  }))
}
