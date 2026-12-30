import {
  BEER_COLORS,
  BEER_STYLES,
  isBeerColor,
  type BeerColor,
  type BeerStyle,
} from '@/shared/domain/beer'
import { alcoholUnitsIn, isAlcoholFree } from '@/shared/domain/alcohol'
import {
  BEER_FORMATS,
  CONTAINER_KINDS,
  containerOf,
  FORMATS_BY_VOLUME,
  sizeOf,
  type BeerFormat,
  type BeerSize,
} from '@/shared/domain/format'
import type { CollectedBeer, CollectedFormat } from './collectedBeer'

export const STRENGTH_FILTERS = ['alcoholFree', 'light', 'medium', 'strong'] as const
export const UNIT_FILTERS = ['upToOneUnit', 'oneToTwoUnits', 'moreThanTwoUnits'] as const

const LIKED_FILTERS = ['liked'] as const
const RATING_FILTERS = ['fourStars', 'threeStars', 'unrated'] as const
const OPINION_FILTERS = [...LIKED_FILTERS, ...RATING_FILTERS] as const

const SHORTCUT_GROUPS = { liked: LIKED_FILTERS, alcoholFree: STRENGTH_FILTERS } as const
const SHORTCUTS = ['liked', 'alcoholFree'] as const
type Shortcut = (typeof SHORTCUTS)[number]

export type BeerOwner = 'you' | 'member'

export const OPINIONS_SEEN_OF: Record<BeerOwner, readonly (typeof OPINION_FILTERS)[number][]> = {
  you: OPINION_FILTERS,
  member: RATING_FILTERS,
}

const BEER_FILTER_GROUPS = [
  BEER_COLORS,
  BEER_STYLES,
  LIKED_FILTERS,
  RATING_FILTERS,
  STRENGTH_FILTERS,
] as const
const SIZE_FILTERS = [...new Set(FORMATS_BY_VOLUME.map(sizeOf))]
const FORMAT_FILTER_GROUPS = [BEER_FORMATS, CONTAINER_KINDS, SIZE_FILTERS, UNIT_FILTERS] as const

type BeerFilter = (typeof BEER_FILTER_GROUPS)[number][number]
type FormatFilter = (typeof FORMAT_FILTER_GROUPS)[number][number]
export type CollectionFilter = BeerFilter | FormatFilter

export const COLLECTION_FILTERS: readonly CollectionFilter[] = [
  ...BEER_FILTER_GROUPS.flat(),
  ...FORMAT_FILTER_GROUPS.flat(),
]

export type FilterChange = (filters: readonly CollectionFilter[]) => readonly CollectionFilter[]

const MEDIUM_STRENGTH = { from: 5, to: 7 }
const FEW_UNITS = 1
const SOME_UNITS = 2

function strengthsOf({
  alcoholByVolume,
}: CollectedBeer): readonly (typeof STRENGTH_FILTERS)[number][] {
  if (alcoholByVolume === null) return []
  if (isAlcoholFree(alcoholByVolume)) return ['alcoholFree', 'light']
  if (alcoholByVolume < MEDIUM_STRENGTH.from) return ['light']
  return alcoholByVolume > MEDIUM_STRENGTH.to ? ['strong'] : ['medium']
}

function matchesBeer(beer: CollectedBeer, filter: BeerFilter): boolean {
  switch (filter) {
    case 'liked':
      return beer.liked
    case 'fourStars':
      return (beer.rating ?? 0) >= 4
    case 'threeStars':
      return (beer.rating ?? 0) >= 3
    case 'unrated':
      return beer.rating === null
    default:
      return [beer.color, beer.style, ...strengthsOf(beer)].includes(filter)
  }
}

function unitFilterOf(
  { alcoholByVolume }: CollectedBeer,
  { format }: CollectedFormat,
): (typeof UNIT_FILTERS)[number] | null {
  const units = alcoholUnitsIn(format, alcoholByVolume)
  if (units === null) return null
  if (units <= FEW_UNITS) return 'upToOneUnit'
  return units > SOME_UNITS ? 'moreThanTwoUnits' : 'oneToTwoUnits'
}

function matchesFormat(
  beer: CollectedBeer,
  collected: CollectedFormat,
  filter: FormatFilter,
): boolean {
  const { format } = collected
  return (
    filter === format ||
    filter === containerOf(format) ||
    filter === sizeOf(format) ||
    filter === unitFilterOf(beer, collected)
  )
}

function passes<Filter extends CollectionFilter>(
  group: readonly Filter[],
  filters: readonly CollectionFilter[],
  matches: (filter: Filter) => boolean,
): boolean {
  const chosen = group.filter((filter) => filters.includes(filter))
  return chosen.length === 0 || chosen.some(matches)
}

export function filterBeers(
  beers: readonly CollectedBeer[],
  filters: readonly CollectionFilter[],
): readonly CollectedBeer[] {
  return beers.filter(
    (beer) =>
      BEER_FILTER_GROUPS.every((group) =>
        passes<BeerFilter>(group, filters, (filter) => matchesBeer(beer, filter)),
      ) &&
      beer.formats.some((format) =>
        FORMAT_FILTER_GROUPS.every((group) =>
          passes<FormatFilter>(group, filters, (filter) => matchesFormat(beer, format, filter)),
        ),
      ),
  )
}

export function toggleFilter(
  filters: readonly CollectionFilter[],
  filter: CollectionFilter,
): readonly CollectionFilter[] {
  return filters.includes(filter)
    ? filters.filter((other) => other !== filter)
    : [...filters, filter]
}

export function countByColor(
  beers: readonly CollectedBeer[],
  filters: readonly CollectionFilter[],
): readonly { readonly color: BeerColor; readonly count: number }[] {
  return BEER_COLORS.map((color) => ({
    color,
    count: beers.filter((beer) => beer.color === color).length,
  }))
    .filter(({ color, count }) => count > 0 || filters.includes(color))
    .toSorted((first, second) => second.count - first.count)
}

export function countByShortcut(
  beers: readonly CollectedBeer[],
  filters: readonly CollectionFilter[],
): readonly { readonly shortcut: Shortcut; readonly count: number }[] {
  return SHORTCUTS.filter(
    (shortcut) => filters.includes(shortcut) || beers.some((beer) => matchesBeer(beer, shortcut)),
  ).map((shortcut) => {
    const group: readonly CollectionFilter[] = SHORTCUT_GROUPS[shortcut]
    const others = filters.filter((filter) => !group.includes(filter))
    return { shortcut, count: filterBeers(beers, [...others, shortcut]).length }
  })
}

export function stylesIn(
  beers: readonly CollectedBeer[],
  filters: readonly CollectionFilter[],
): readonly BeerStyle[] {
  return BEER_STYLES.filter(
    (style) => filters.includes(style) || beers.some((beer) => beer.style === style),
  )
}

export function sizesIn(
  beers: readonly CollectedBeer[],
  filters: readonly CollectionFilter[],
): readonly BeerSize[] {
  const collected = new Set(
    beers.flatMap(({ formats }) => formats.map(({ format }) => sizeOf(format))),
  )
  return SIZE_FILTERS.filter((size) => filters.includes(size) || collected.has(size))
}

export function formatsAmong(filters: readonly CollectionFilter[]): readonly BeerFormat[] {
  return BEER_FORMATS.filter((format) => filters.includes(format))
}

export function withoutColors(filters: readonly CollectionFilter[]): readonly CollectionFilter[] {
  return filters.filter((filter) => !isBeerColor(filter))
}

export function withoutQuickFilters(
  filters: readonly CollectionFilter[],
): readonly CollectionFilter[] {
  const shortcuts: readonly CollectionFilter[] = SHORTCUTS
  return withoutColors(filters).filter((filter) => !shortcuts.includes(filter))
}
