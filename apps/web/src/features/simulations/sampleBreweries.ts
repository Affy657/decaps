import faribolesLogo from '@/features/breweries/sample-logos/fariboles.webp'
import facticeLogo from '@/features/breweries/sample-logos/factice.webp'
import pipeauLogo from '@/features/breweries/sample-logos/pipeau.webp'
import type { MappedBrewery } from '@/shared/api/client'
import { HUGE_COLLECTION, LONG_NAME } from './sampleBeers'

const CROWD = 360
const SPREAD = 9
const MOST_BEERS = 6

type Town = readonly [
  city: string,
  country: MappedBrewery['country'],
  latitude: number,
  longitude: number,
]

const TOWNS: readonly Town[] = [
  ['Tournai', 'be', 50.61, 3.39],
  ['Bruges', 'be', 51.21, 3.22],
  ['Liège', 'be', 50.63, 5.57],
  ['Dinant', 'be', 50.26, 4.91],
  ['Anvers', 'be', 51.22, 4.4],
  ['Bouillon', 'be', 49.79, 5.07],
  ['Lille', 'fr', 50.63, 3.06],
  ['Dunkerque', 'fr', 51.03, 2.38],
  ['Strasbourg', 'fr', 48.58, 7.75],
  ['Lyon', 'fr', 45.75, 4.85],
  ['Rennes', 'fr', 48.11, -1.67],
  ['Bordeaux', 'fr', 44.84, -0.58],
  ['Bastia', 'fr', 42.7, 9.45],
  ['Toulouse', 'fr', 43.6, 1.44],
  ['Munich', 'de', 48.14, 11.58],
  ['Bamberg', 'de', 49.89, 10.89],
  ['Cologne', 'de', 50.94, 6.96],
  ['Utrecht', 'nl', 52.09, 5.12],
  ['Dublin', 'ie', 53.33, -6.25],
  ['Prague', 'cz', 50.09, 14.42],
  ['Barcelone', 'es', 41.39, 2.17],
  ['Turin', 'it', 45.07, 7.69],
  ['Édimbourg', 'gb', 55.95, -3.2],
  ['Copenhague', 'dk', 55.68, 12.57],
  ['Montréal', 'ca', 45.51, -73.59],
  ['Portland', 'us', 45.52, -122.68],
  ['Mexico', 'mx', 19.43, -99.13],
  ['São Paulo', 'br', -23.55, -46.64],
  ['Dakar', 'sn', 14.69, -17.44],
  ['Le Cap', 'za', -33.93, 18.42],
  ['Tokyo', 'jp', 35.69, 139.69],
  ['Melbourne', 'au', -37.81, 144.96],
]

const NAMES = [
  'Brasserie de la Factice',
  'Brasserie du Bobard',
  'Les Fariboles',
  'Brasserie du Pipeau',
  'La Carabistouille',
  'Brasserie de la Galéjade',
]

export const LOGOS = { factice: facticeLogo, fariboles: faribolesLogo, pipeau: pipeauLogo }

const LOGO_OF: Readonly<Record<string, string>> = {
  'Brasserie de la Factice': LOGOS.factice,
  'Les Fariboles': LOGOS.fariboles,
  'Brasserie du Pipeau': LOGOS.pipeau,
}

const FOUND: Readonly<Record<string, readonly string[]>> = {
  Tournai: ['la-factice-blonde', 'la-factice-ambree', 'la-factice-blanche'],
  Lille: ['canular-cerise'],
  Strasbourg: ['trois-bobards'],
  Dublin: ['songe-creux'],
  Bruges: ['simili-brune'],
}

const nameAt = (place: number, city: string) =>
  place < NAMES.length ? (NAMES[place] ?? city) : `Brasserie de ${city}`

const TO_PLACE: MappedBrewery = {
  id: 'nowhere',
  name: 'Brasserie du Mirage',
  country: 'be',
  city: null,
  coordinates: null,
  beers: ['mirage'],
  logo: null,
}

export const MAPPED_BREWERIES: MappedBrewery[] = [
  ...TOWNS.map(([city, country, latitude, longitude], place) => ({
    id: place === 0 ? 'factice' : `brewery-${place}`,
    name: nameAt(place, city),
    country,
    city,
    coordinates: { latitude, longitude },
    beers: [...(FOUND[city] ?? [`beer-of-${place}`])],
    logo: LOGO_OF[nameAt(place, city)] ?? null,
  })),
  TO_PLACE,
]

const besides = (place: number, step: number) => ((place * step) % SPREAD) - SPREAD / 2

export const CROWD_OF_BREWERIES: MappedBrewery[] = Array.from({ length: CROWD }, (_, place) => {
  const { coordinates, ...brewery } = MAPPED_BREWERIES[place % TOWNS.length] ?? TO_PLACE
  return {
    ...brewery,
    id: `${brewery.id}-${place}`,
    name: place % 5 === 0 ? LONG_NAME : brewery.name,
    coordinates: coordinates && {
      latitude: coordinates.latitude + besides(place, 4) / SPREAD,
      longitude: coordinates.longitude + besides(place, 7) / SPREAD,
    },
    beers:
      place % 3 === 0
        ? HUGE_COLLECTION.beers.slice(place / 3, place / 3 + MOST_BEERS).map(({ id }) => id)
        : [`beer-of-${place}`],
  }
})
