export const CONTAINER_KINDS = ['bottle', 'can', 'keg'] as const
export type ContainerKind = (typeof CONTAINER_KINDS)[number]

export const BEER_SIZES = [
  'cl25',
  'cl33',
  'cl37',
  'cl44',
  'cl50',
  'cl56',
  'cl65',
  'cl75',
  'cl100',
  'moreThanOneLiter',
] as const
export type BeerSize = (typeof BEER_SIZES)[number]

export const BEER_FORMATS = [
  'slimCan25',
  'slimCan33',
  'can33',
  'can44',
  'can50',
  'can56',
  'can100',
  'bottle25',
  'bottle33',
  'stubbyBottle33',
  'bottle37',
  'bottle50',
  'bottle65',
  'bottle75',
  'bottle100',
  'magnum150',
  'jeroboam300',
  'keg500',
  'keg600',
] as const
export type BeerFormat = (typeof BEER_FORMATS)[number]

export const FORMAT_KINDS = {
  slimCan25: 'slimCan',
  slimCan33: 'slimCan',
  can33: 'can',
  can44: 'can',
  can50: 'can',
  can56: 'can',
  can100: 'can',
  bottle25: 'bottle',
  bottle33: 'bottle',
  stubbyBottle33: 'stubbyBottle',
  bottle37: 'bottle',
  bottle50: 'bottle',
  bottle65: 'bottle',
  bottle75: 'bottle',
  bottle100: 'bottle',
  magnum150: 'magnum',
  jeroboam300: 'jeroboam',
  keg500: 'keg',
  keg600: 'keg',
} as const satisfies Record<BeerFormat, string>
export type FormatKind = (typeof FORMAT_KINDS)[BeerFormat]

type FormatDescription = readonly [ContainerKind, BeerSize, number]

const DESCRIPTIONS: Record<BeerFormat, FormatDescription> = {
  slimCan25: ['can', 'cl25', 25],
  slimCan33: ['can', 'cl33', 33],
  can33: ['can', 'cl33', 33],
  can44: ['can', 'cl44', 44],
  can50: ['can', 'cl50', 50],
  can56: ['can', 'cl56', 56.8],
  can100: ['can', 'cl100', 100],
  bottle25: ['bottle', 'cl25', 25],
  bottle33: ['bottle', 'cl33', 33],
  stubbyBottle33: ['bottle', 'cl33', 33],
  bottle37: ['bottle', 'cl37', 37.5],
  bottle50: ['bottle', 'cl50', 50],
  bottle65: ['bottle', 'cl65', 65],
  bottle75: ['bottle', 'cl75', 75],
  bottle100: ['bottle', 'cl100', 100],
  magnum150: ['bottle', 'moreThanOneLiter', 150],
  jeroboam300: ['bottle', 'moreThanOneLiter', 300],
  keg500: ['keg', 'moreThanOneLiter', 500],
  keg600: ['keg', 'moreThanOneLiter', 600],
}

export function containerOf(format: BeerFormat): ContainerKind {
  return DESCRIPTIONS[format][0]
}

export function sizeOf(format: BeerFormat): BeerSize {
  return DESCRIPTIONS[format][1]
}

export const CENTILITERS_PER_LITER = 100

export function volumeOf(format: BeerFormat): number {
  return DESCRIPTIONS[format][2]
}
