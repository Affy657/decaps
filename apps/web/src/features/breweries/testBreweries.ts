import type { MappedBrewery } from '@/shared/api/client'

const PLACES = {
  Lille: { latitude: 50.63, longitude: 3.06 },
  Roubaix: { latitude: 50.69, longitude: 3.17 },
  Lyon: { latitude: 45.75, longitude: 4.85 },
  Liège: { latitude: 50.63, longitude: 5.57 },
  Dublin: { latitude: 53.33, longitude: -6.25 },
  Tokyo: { latitude: 35.68, longitude: 139.69 },
} as const

export type KnownCity = keyof typeof PLACES

export function breweryIn(
  city: KnownCity | null,
  name: string,
  changes: Partial<MappedBrewery> = {},
): MappedBrewery {
  return {
    id: name.toLowerCase(),
    name,
    country: 'fr',
    city,
    coordinates: city === null ? null : PLACES[city],
    beers: [`${name.toLowerCase()} blonde`],
    logo: null,
    ...changes,
  }
}
