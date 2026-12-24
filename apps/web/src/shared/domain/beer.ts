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

export const CONTAINERS = ['can33', 'can50', 'bottle25', 'bottle33', 'bottle75'] as const
export type Container = (typeof CONTAINERS)[number]
