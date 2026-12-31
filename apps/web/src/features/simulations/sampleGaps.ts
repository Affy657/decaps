import type { BeerToComplete, CatalogGaps } from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'
import { LONG_NAME } from './sampleBeers'

const BEER: BeerToComplete = {
  id: 'canular-cerise',
  name: 'Canular Cerise',
  color: 'red',
  catalogPhoto: null,
  memberCount: 3,
  addedAt: null,
  toCheck: false,
  isBlank: false,
  gaps: ['photo', 'story'],
}

const beerToFind = (id: string, name: string): BeerToComplete => ({
  ...BEER,
  id,
  name,
  memberCount: 0,
})

export const NOTHING_TO_COMPLETE: CatalogGaps = {
  beerCount: 0,
  beers: [],
  toFindCount: 0,
  toFind: [],
  breweryCount: 0,
  breweries: [],
}

export const GAPS: CatalogGaps = {
  beerCount: 1240,
  beers: [
    {
      ...BEER,
      addedAt: daysFromNow(0),
      toCheck: true,
      isBlank: true,
      gaps: ['style', 'alcoholByVolume', 'photo', 'brewery', 'story'],
    },
    {
      ...BEER,
      id: 'long-name',
      name: LONG_NAME,
      color: null,
      addedAt: daysFromNow(-9),
      gaps: ['brand', 'variant', 'color', 'alcoholByVolume', 'format', 'photo', 'brewery', 'story'],
    },
    { ...BEER, id: 'songe-creux', name: 'Songe Creux', color: 'black' },
    { ...BEER, id: 'pipeau-dore', name: 'Pipeau Doré', color: 'blonde', gaps: ['story'] },
    { ...BEER, id: 'faux-semblant', name: 'Faux Semblant', color: 'amber', gaps: ['format'] },
    { ...BEER, id: 'toc-pils', name: 'Toc Pils', color: 'blonde', gaps: ['brewery'] },
  ],
  toFindCount: 563,
  toFind: [
    beerToFind('bobard-ambree', 'Bobard Ambrée'),
    beerToFind('bobard-triple', 'Bobard Triple'),
    beerToFind('long-name-to-find', LONG_NAME),
    beerToFind('fariboles', 'Fariboles'),
    beerToFind('simili-brune', 'Simili Brune'),
    beerToFind('sornette', 'Sornette'),
  ],
  breweryCount: 2,
  breweries: [
    {
      id: 'postiche',
      name: 'Brasserie Postiche',
      country: 'fr',
      city: null,
      beerCount: 2,
      isBlank: true,
      gaps: ['city', 'foundedIn', 'story', 'coordinates'],
    },
    {
      id: 'factice',
      name: 'Brasserie de la Factice',
      country: 'be',
      city: 'Faussebourg-sur-Escaut',
      beerCount: 4,
      isBlank: false,
      gaps: ['story'],
    },
  ],
}
