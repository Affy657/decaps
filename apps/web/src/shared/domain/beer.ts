export const BEER_COLORS = ['blonde', 'white', 'amber', 'red', 'brown', 'black'] as const
export type BeerColor = (typeof BEER_COLORS)[number]

export const BEER_STYLES = [
  'lager',
  'paleAle',
  'ipa',
  'abbey',
  'trappist',
  'tripel',
  'farmhouse',
  'stout',
  'sour',
  'fruit',
  'radler',
] as const
export type BeerStyle = (typeof BEER_STYLES)[number]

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
} as const
export type BeerFormat = keyof typeof FORMAT_KINDS
export type FormatKind = (typeof FORMAT_KINDS)[BeerFormat]
