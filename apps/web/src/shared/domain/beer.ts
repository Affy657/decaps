export const BEER_COLORS = ['blonde', 'white', 'amber', 'red', 'brown', 'black'] as const
export type BeerColor = (typeof BEER_COLORS)[number]

const COLOR_CODES: readonly string[] = BEER_COLORS

export const isBeerColor = (code: string): code is BeerColor => COLOR_CODES.includes(code)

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

const STYLE_CODES: readonly string[] = BEER_STYLES

export const isBeerStyle = (code: string): code is BeerStyle => STYLE_CODES.includes(code)

export const LONGEST_BEER_NAME = 80
const SHORTEST_BEER_NAME = 2

export const keptBeerName = (typed: string) => typed.trim().replaceAll(/\s+/g, ' ')

export function isBeerName(typed: string): boolean {
  const name = keptBeerName(typed)
  return (
    name.length >= SHORTEST_BEER_NAME &&
    name.length <= LONGEST_BEER_NAME &&
    /[\p{L}\p{N}]/u.test(name)
  )
}
