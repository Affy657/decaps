import {
  BEER_FORMATS,
  CENTILITERS_PER_LITER,
  containerOf,
  volumeOf,
  type BeerFormat,
} from '@/shared/domain/format'

export const FORMAT_FAMILIES = ['usual', 'can', 'bottle', 'large', 'keg'] as const
export type FormatFamily = (typeof FORMAT_FAMILIES)[number]

const USUAL_FORMATS: readonly BeerFormat[] = [
  'slimCan33',
  'can33',
  'can44',
  'can50',
  'bottle25',
  'stubbyBottle33',
  'bottle33',
  'bottle50',
  'bottle75',
  'magnum150',
  'keg500',
  'keg600',
]

function containerFamilyOf(format: BeerFormat): FormatFamily {
  const container = containerOf(format)
  return container === 'bottle' && volumeOf(format) > CENTILITERS_PER_LITER ? 'large' : container
}

export function formatsIn(family: FormatFamily): readonly BeerFormat[] {
  if (family === 'usual') return USUAL_FORMATS
  return BEER_FORMATS.filter((format) => containerFamilyOf(format) === family)
}

export function firstFamilyWith(format: BeerFormat | null): FormatFamily {
  if (format === null || USUAL_FORMATS.includes(format)) return 'usual'
  return containerFamilyOf(format)
}
