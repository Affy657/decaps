import type {
  CatalogBeer,
  CollectionAnswer,
  FriendWithBeer,
  OwnedBeer,
  Progress,
  SentBy,
  Series,
  ShownBeer,
  TierStep,
  WishedBeer,
} from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import { daysFromNow } from './daysFromNow'

export const LONG_NAME = 'Brasserie Artisanale du Vieux Moulin de Saint-Glinglin-les-Bains Ambrée'
export const LONG_USERNAME = 'Maximilienne-Mirabel'

const MANY = 180

type BeerFacts = Partial<Omit<OwnedBeer, 'formats' | 'knownFormats'>> & {
  readonly name: string
  readonly formats?: readonly BeerFormat[]
  readonly knownFormats?: readonly BeerFormat[]
}

const COMBINING_MARKS = /\p{Mn}/gu

const slugOf = (name: string) =>
  name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase().replaceAll(' ', '-')

export function beerWith({
  name,
  formats = ['bottle33'],
  knownFormats = [],
  ...facts
}: BeerFacts): OwnedBeer {
  return {
    id: slugOf(name),
    name,
    brand: name,
    variant: '',
    style: 'lager',
    color: 'blonde',
    alcoholByVolume: 5,
    addedAt: daysFromNow(-3),
    rating: null,
    liked: false,
    taste: UNKNOWN_TASTE,
    catalogPhoto: null,
    catalogPhotos: [],
    ownPhotos: [],
    missingPhotos: [],
    awaitedFields: [],
    formats: formats.map((format, place) => ({
      format,
      volumeCentiliters: null,
      addedAt: daysFromNow(place - 9),
      correctableCode: null,
    })),
    favoriteFormat: null,
    ...facts,
    knownFormats: [...new Set([...knownFormats, ...formats])],
  }
}

export const FACTICE = beerWith({
  name: 'La Factice Blonde',
  brand: 'La Factice',
  variant: 'Blonde',
  alcoholByVolume: 5.5,
})

export const FACTICE_IN_TWO_FORMATS = beerWith({
  ...FACTICE,
  rating: 4,
  formats: ['bottle33', 'can50'],
})

export const FACTICE_IN_MANY_FORMATS = beerWith({
  ...FACTICE,
  rating: 4,
  formats: ['bottle33', 'can33', 'can50', 'bottle25'],
})

export const NEVER_PHOTOGRAPHED = beerWith({
  name: 'Calembredaine Rousse',
  color: 'amber',
  missingPhotos: ['bottle33'],
})

export const PHOTOGRAPHED_IN_ONE_FORMAT = beerWith({
  name: 'Calembredaine Rousse',
  color: 'amber',
  formats: ['can50', 'bottle33'],
  missingPhotos: ['bottle33'],
})

export const NEARLY_EMPTY = beerWith({
  name: 'Galéjade Mystère',
  style: null,
  color: null,
  alcoholByVolume: null,
  missingPhotos: ['bottle33'],
  awaitedFields: ['style', 'color', 'alcoholByVolume'],
})

export const FORMATS_TO_FIND = beerWith({
  name: 'Mirliton Doré',
  formats: ['bottle33'],
  knownFormats: ['slimCan25', 'bottle25', 'can33', 'can50', 'bottle75', 'magnum150', 'keg500'],
})

export const EVERY_FORMAT_FOUND = beerWith({
  name: 'Mirliton Doré',
  formats: ['bottle33', 'can50', 'bottle75'],
})

const BEERS: OwnedBeer[] = [
  FACTICE,
  beerWith({ name: 'Songe Creux', color: 'black', style: 'stout', rating: 5, formats: ['can33'] }),
  beerWith({
    name: 'La Factice Ambrée',
    color: 'amber',
    style: 'abbey',
    rating: 4.5,
    liked: true,
    formats: ['bottle33', 'bottle25', 'bottle75'],
    knownFormats: ['can50'],
  }),
  beerWith({ name: 'Canular Cerise', color: 'red', style: 'fruit', rating: 3.5 }),
  beerWith({
    name: 'Trois Bobards',
    style: 'farmhouse',
    rating: 4,
    liked: true,
    formats: ['bottle75', 'can50'],
  }),
  beerWith({ name: 'La Factice Blanche', color: 'white', style: null, rating: 3 }),
  beerWith({ name: 'Simili Brune', color: 'brown', style: 'abbey', formats: ['can33'] }),
]

export const EXPERIENCE_GAINS: CollectionAnswer['experienceGains'] = {
  newBeer: 10,
  newFormat: 5,
  newColor: 10,
  newStyle: 10,
  newBrand: 5,
  discoveredBeer: 20,
  newCode: 5,
  beerPhoto: 5,
  correction: 5,
}

export const TIERS: TierStep[] = [
  { tier: 'copper', level: 3, remainingExperience: 0 },
  { tier: 'silver', level: 6, remainingExperience: 20 },
  { tier: 'gold', level: 10, remainingExperience: 315 },
  { tier: 'ruby', level: 15, remainingExperience: 965 },
  { tier: 'emerald', level: 20, remainingExperience: 1865 },
  { tier: 'brewer', level: 30, remainingExperience: 4415 },
]

export const PROGRESS: Progress = {
  experience: 185,
  level: 5,
  levelProgress: 0.7,
  remainingExperience: 20,
  tier: 'copper',
}

export const COLLECTION: CollectionAnswer = {
  beers: BEERS,
  favorites: ['la-factice-ambree', 'songe-creux', 'trois-bobards'],
  progress: PROGRESS,
  tiers: TIERS,
  firstTimes: {
    colors: ['blonde', 'white', 'amber', 'red', 'brown', 'black'],
    styles: ['lager', 'stout', 'abbey', 'fruit', 'farmhouse'],
    brandCount: 5,
  },
  experienceGains: EXPERIENCE_GAINS,
}

const notReached = (step: TierStep): TierStep => ({
  ...step,
  remainingExperience: step.level * 10,
})

export const EMPTY_COLLECTION: CollectionAnswer = {
  ...COLLECTION,
  beers: [],
  favorites: [],
  progress: { experience: 0, level: 1, levelProgress: 0, remainingExperience: 10, tier: null },
  tiers: TIERS.map(notReached),
  firstTimes: { colors: [], styles: [], brandCount: 0 },
}

function oneOfMany(place: number): OwnedBeer {
  const beer = BEERS[place % BEERS.length] ?? FACTICE
  const name = place % 5 === 0 ? LONG_NAME : beer.name
  return { ...beer, id: `${beer.id}-${place}`, name }
}

export const HUGE_COLLECTION: CollectionAnswer = {
  ...COLLECTION,
  beers: Array.from({ length: MANY }, (_, place) => oneOfMany(place)),
  favorites: [],
}

export const INES: SentBy = {
  username: 'Inès',
  badgeColor: 'red',
  tier: 'gold',
  photo: null,
  word: 'loved',
  rating: 4.5,
}

const FRIENDS: FriendWithBeer[] = [
  {
    username: 'Lucas',
    badgeColor: 'green',
    tier: 'emerald',
    photo: null,
    formats: ['bottle33'],
    rating: 4.5,
  },
  {
    username: LONG_USERNAME,
    badgeColor: 'amber',
    tier: null,
    photo: null,
    formats: ['can50'],
    rating: null,
  },
]

export const CATALOG_BEER: CatalogBeer & { readonly name: string } = {
  id: 'pipeau',
  name: 'Pipeau',
  brand: 'Pipeau',
  variant: '',
  style: 'abbey',
  color: 'amber',
  alcoholByVolume: 8.4,
  catalogPhoto: null,
  catalogPhotos: [],
  friends: FRIENDS,
  totals: { memberCount: 48, ratingCount: 41, averageRating: 4.1, likeCount: 23 },
  isChecked: true,
  isToFind: false,
  tasteProfile: { members: 12, bitter: 3.4, sweet: 2.6, sour: 1.2, fruity: 2.8, roasted: 3.9 },
  info: {
    brewery: { id: 'factice', name: 'Brasserie de la Factice', country: 'be' },
    story: {
      french: 'Née d’un pari perdu, elle doit sa couleur à un malt que personne n’a jamais vu.',
      english: 'Born from a lost bet, it owes its color to a malt that nobody has ever seen.',
    },
  },
  cheers: [],
  sentBy: [],
  isWished: false,
  completedBy: [],
}

const PIPEAU_WISH: ShownBeer = {
  id: CATALOG_BEER.id,
  name: CATALOG_BEER.name,
  color: CATALOG_BEER.color,
  format: 'bottle33',
  catalogPhoto: null,
  isToFind: false,
}

export const WISHES: WishedBeer[] = [
  PIPEAU_WISH,
  { ...PIPEAU_WISH, id: 'galejade', name: 'Galéjade', color: 'white', format: 'can50' },
  { ...PIPEAU_WISH, id: 'sornette', name: LONG_NAME, color: 'red', format: 'bottle75' },
  { ...PIPEAU_WISH, id: 'calembour', name: 'Calembour', color: null, format: null, isToFind: true },
]

const shownBeerOf = ({ id, name, color, formats, catalogPhoto }: OwnedBeer): ShownBeer => ({
  id,
  name,
  color,
  format: formats[0]?.format ?? null,
  catalogPhoto,
  isToFind: false,
})

export const UNCHECKED_BEER: CatalogBeer = {
  ...CATALOG_BEER,
  id: 'biere-en-verification',
  name: null,
  brand: null,
  variant: null,
  style: null,
  color: null,
  alcoholByVolume: null,
  isChecked: false,
  info: null,
  tasteProfile: null,
}

export const BEER_TO_FIND: CatalogBeer & { readonly name: string } = {
  ...CATALOG_BEER,
  id: 'calembour',
  name: 'Calembour',
  brand: 'Calembour',
  style: null,
  color: null,
  alcoholByVolume: null,
  friends: [],
  totals: { memberCount: 0, ratingCount: 0, averageRating: null, likeCount: 0 },
  isToFind: true,
  tasteProfile: null,
  info: {
    brewery: { id: 'factice', name: 'Brasserie de la Factice', country: 'be' },
    story: null,
  },
}

export const MANY_WISHES: WishedBeer[] = HUGE_COLLECTION.beers.map(shownBeerOf)

const missingBeer = (name: string, facts: Partial<ShownBeer> = {}): ShownBeer => ({
  ...PIPEAU_WISH,
  id: slugOf(name),
  name,
  ...facts,
})

const collected = (...names: readonly string[]): ShownBeer[] =>
  BEERS.filter(({ name }) => names.includes(name)).map(shownBeerOf)

export const SERIES_TO_FILL: Series = {
  id: 'la-factice',
  category: 'brand',
  title: { french: 'Toute la famille Factice', english: 'The whole Factice family' },
  story: {
    french: 'Une seule cuve, une seule recette, et cinq noms trouvés un soir de grand vent.',
    english: 'One tank, one recipe, and five names found on a very windy night.',
  },
  beers: [
    ...collected('La Factice Blonde', 'La Factice Ambrée', 'La Factice Blanche'),
    missingBeer('La Factice Brune', { color: 'brown' }),
    PIPEAU_WISH,
  ],
}

export const FULL_SERIES: Series = {
  id: 'black-out',
  category: 'style',
  title: { french: 'Les nuits sans lune', english: 'Moonless nights' },
  story: null,
  beers: collected('Songe Creux', 'Simili Brune'),
}

export const LAST_BEER_SERIES: Series = {
  ...SERIES_TO_FILL,
  id: 'last-beer',
  title: { french: 'Les trois sœurs Factice', english: 'The three Factice sisters' },
  beers: collected('La Factice Blonde', 'La Factice Ambrée', 'La Factice Blanche'),
}

const UNTOUCHED_SERIES: Series = {
  id: 'liars',
  category: 'region',
  title: { french: 'Les bobards en bouteille', english: 'Tall tales in a bottle' },
  story: null,
  beers: [
    missingBeer('Galéjade', { color: 'white', format: 'can50' }),
    missingBeer('Sornette', { color: 'red', format: 'bottle75' }),
    missingBeer('Calembour', { color: null, format: null, isToFind: true }),
    missingBeer('Carabistouille', { color: 'black', format: 'can33' }),
  ],
}

export const SERIES_OF_MYSTERIES: Series = {
  ...SERIES_TO_FILL,
  id: 'mysteries',
  beers: SERIES_TO_FILL.beers.concat(
    missingBeer('Calembour', { color: null, format: null, isToFind: true }),
    missingBeer('Carabistouille', { color: null, format: 'can33', isToFind: true }),
    missingBeer(LONG_NAME, { color: null, format: 'bottle75', isToFind: true }),
  ),
}

const LONGEST_SERIES: Series = {
  id: 'longest',
  category: 'theme',
  title: {
    french: 'Anticonstitutionnellement et sans bulles',
    english: 'Unconstitutionally and very hoppily so',
  },
  story: null,
  beers: HUGE_COLLECTION.beers.slice(0, 24).map(shownBeerOf),
}

export const SERIES: Series[] = [UNTOUCHED_SERIES, FULL_SERIES, SERIES_TO_FILL]

export const MANY_SERIES: Series[] = Array.from({ length: 40 }, (_, place) => {
  const series = [...SERIES, LONGEST_SERIES][place % 4] ?? SERIES_TO_FILL
  return { ...series, id: `${series.id}-${place}` }
})

export const catalogBeerOf = ({
  id,
  name,
  brand,
  variant,
  style,
  color,
  alcoholByVolume,
  catalogPhoto,
  catalogPhotos,
}: OwnedBeer): CatalogBeer => ({
  ...CATALOG_BEER,
  id,
  name,
  brand,
  variant,
  style,
  color,
  alcoholByVolume,
  catalogPhoto,
  catalogPhotos,
})
