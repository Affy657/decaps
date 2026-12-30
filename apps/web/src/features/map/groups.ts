import { foundFirst } from '@/features/breweries/foundBreweries'
import type { Country } from '@/shared/api/client'
import { groupedBy } from './groupedBy'
import type { PlacedBrewery } from './placedBreweries'
import type { MapPoint } from './projection'

const MOST_COUNTRIES_NEARBY = 2
const CAPS_APART = 40
const STEPS_PER_DOUBLE = 2

export type Group = MapPoint & {
  readonly id: string
  readonly breweries: readonly PlacedBrewery[]
}

export const steadyScale = (scale: number) =>
  2 ** (Math.floor(Math.log2(scale) * STEPS_PER_DOUBLE) / STEPS_PER_DOUBLE)

const middleOf = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

const firstOf = (ids: readonly string[]) =>
  ids.reduce((first, id) => (id < first ? id : first), ids[0] ?? '')

function gather(breweries: readonly PlacedBrewery[]): Group {
  return {
    id: firstOf(breweries.map(({ id }) => id)),
    x: middleOf(breweries.map(({ place }) => place.x)),
    y: middleOf(breweries.map(({ place }) => place.y)),
    breweries: foundFirst(breweries),
  }
}

function closestPair(groups: readonly Group[], distance: number): readonly [Group, Group] | null {
  let closest: readonly [Group, Group] | null = null
  let least = distance
  for (const [place, one] of groups.entries()) {
    for (const other of groups.slice(place + 1)) {
      const apart = Math.hypot(one.x - other.x, one.y - other.y)
      if (apart < least) {
        least = apart
        closest = [one, other]
      }
    }
  }
  return closest
}

export function groupBreweries(
  breweries: readonly PlacedBrewery[],
  scale: number,
): readonly Group[] {
  const cell = CAPS_APART / 2 / scale
  const byCell = groupedBy(
    breweries,
    ({ place }) => `${Math.floor(place.x / cell)} ${Math.floor(place.y / cell)}`,
  )
  let groups = [...byCell.values()].map(gather)
  let pair = closestPair(groups, CAPS_APART / scale)
  while (pair !== null) {
    const [one, other] = pair
    groups = [
      ...groups.filter((group) => group !== one && group !== other),
      gather([...one.breweries, ...other.breweries]),
    ]
    pair = closestPair(groups, CAPS_APART / scale)
  }
  return groups.toSorted((one, other) => one.y - other.y)
}

export const groupOf = (groups: readonly Group[], brewery: string) =>
  groups.find(({ breweries }) => breweries.some(({ id }) => id === brewery))

export type GroupName =
  | { readonly kind: 'countries'; readonly count: number }
  | { readonly kind: 'country'; readonly country: Country }
  | { readonly kind: 'city' | 'around' | 'brewery'; readonly name: string }

function nameByTown({ x, y, breweries }: Group): GroupName {
  const fromMiddle = ({ place }: PlacedBrewery) => Math.hypot(place.x - x, place.y - y)
  const [closest] = breweries.toSorted((one, other) => fromMiddle(one) - fromMiddle(other))
  const cities = new Set(breweries.map(({ city }) => city))
  const { city = null, name = '' } = closest ?? {}
  if (city === null) return { kind: 'brewery', name }
  return { kind: cities.size > 1 ? 'around' : 'city', name: city }
}

export function nameGroup(group: Group, everywhere: readonly PlacedBrewery[]): GroupName {
  const { breweries } = group
  const countries = new Set(breweries.map(({ country }) => country))
  if (countries.size > MOST_COUNTRIES_NEARBY) return { kind: 'countries', count: countries.size }
  const [country, otherCountry] = countries
  const isWhole =
    otherCountry === undefined &&
    everywhere.filter((brewery) => brewery.country === country).length === breweries.length
  const isOneTown = new Set(breweries.map(({ city }) => city)).size === 1
  if (country !== undefined && isWhole && !isOneTown) return { kind: 'country', country }
  return nameByTown(group)
}
