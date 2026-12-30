import { isFound, type FoundBrewery } from '@/features/breweries/foundBreweries'
import type { Selection } from './mapAddress'
import { placeBreweries, type PlacedBrewery } from './placedBreweries'
import { boxAround, fitting, holds, HOME, type Box, type Size, type View } from './view'
import world from './world.json'

const CORNERS_MARGIN = 1.1

const placesOf = (breweries: readonly PlacedBrewery[]) => breweries.map(({ place }) => place)

const cornersOf = ({ left, top, right, bottom }: Box) => [
  { x: left, y: top },
  { x: right, y: bottom },
]

export function viewOfCountry(
  country: string,
  breweries: readonly FoundBrewery[],
  size: Size,
): View | null {
  const mainland = world.find((drawn) => drawn.country === country)?.mainland
  const brewed = placeBreweries(breweries.filter((brewery) => brewery.country === country))
  const places = [...placesOf(brewed), ...(mainland === undefined ? [] : cornersOf(mainland))]
  return places.length === 0 ? null : fitting(boxAround(places), size, CORNERS_MARGIN)
}

export function startOf(
  breweries: readonly FoundBrewery[],
  selection: Selection | null,
  size: Size,
): View {
  const placed = placeBreweries(breweries)
  if (selection?.kind === 'country') {
    const view = viewOfCountry(selection.id, breweries, size)
    if (view !== null) return view
  }
  const chosen = placed.find(({ id }) => id === selection?.id)
  if (chosen !== undefined) return fitting(boxAround([chosen.place]), size)
  const found = placesOf(placed.filter(isFound))
  const isAtHome = found.length === 0 || found.some((place) => holds(HOME, place))
  return fitting(isAtHome ? HOME : boxAround(found), size, CORNERS_MARGIN)
}
