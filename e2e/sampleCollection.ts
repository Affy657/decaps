type Scan = readonly [string, string]
type SampleBeer = readonly [
  string,
  string,
  string | null,
  number | null,
  number | null,
  boolean,
  readonly [Scan, ...Scan[]],
]

const SAMPLES: readonly SampleBeer[] = [
  ['Houblon Fictif Rouge', 'red', 'fruit', 4.5, 4, false, [['can50', '2026-12-20']]],
  ['Postiche', 'blonde', 'lager', 4.9, 4.5, true, [['can50', '2026-12-18']]],
  [
    'La Factice Ambrée',
    'amber',
    null,
    6,
    4.5,
    true,
    [
      ['bottle33', '2026-12-14'],
      ['bottle25', '2026-12-16'],
      ['bottle75', '2026-12-19'],
    ],
  ],
  [
    'Trois Bobards',
    'blonde',
    'farmhouse',
    8.5,
    4,
    true,
    [
      ['bottle75', '2026-12-13'],
      ['can50', '2026-12-17'],
    ],
  ],
  ['La Factice Blanche', 'white', null, 4.8, 4, true, [['bottle33', '2026-12-12']]],
  ['Fariboles', 'blonde', 'fruit', 5.9, 3, false, [['bottle33', '2026-12-11']]],
  ['Brasserie Imaginaire Stout', 'black', 'stout', null, 3.5, false, [['bottle33', '2026-12-10']]],
  [
    'La Factice Blonde',
    'blonde',
    'lager',
    5,
    2.5,
    false,
    [
      ['bottle33', '2026-12-02'],
      ['bottle25', '2026-12-04'],
      ['can50', '2026-12-06'],
      ['bottle75', '2026-12-09'],
    ],
  ],
  ['Pipeau', 'amber', 'abbey', 8.4, null, false, [['bottle33', '2026-12-08']]],
  [
    'Brasserie Imaginaire Brune',
    'brown',
    'abbey',
    8.5,
    4,
    true,
    [
      ['bottle33', '2026-12-05'],
      ['bottle75', '2026-12-07'],
    ],
  ],
  ['Canular Cerise', 'red', 'sour', 4.2, 3.5, false, [['bottle33', '2026-12-04']]],
  [
    'Houblon Fictif IPA',
    'blonde',
    'ipa',
    6.2,
    4.5,
    true,
    [
      ['can33', '2026-12-01'],
      ['can50', '2026-12-03'],
    ],
  ],
  ['Songe Creux', 'black', 'stout', 7.2, 5, true, [['can33', '2026-12-02']]],
  ['Toc Pils', 'blonde', 'lager', 4.8, 3, false, [['can33', '2026-12-01']]],
  ['Sornette', 'blonde', 'trappist', 6.5, 3.5, false, [['bottle25', '2026-11-30']]],
  ['Sornette Ambrée', 'amber', 'trappist', 7.5, 4, false, [['bottle75', '2026-11-28']]],
  ['Simili Brune', 'brown', null, 6.5, 2, false, [['can33', '2026-11-26']]],
  ['Brasserie Imaginaire Triple', 'blonde', 'tripel', 9, 4.5, false, [['bottle33', '2026-11-22']]],
  ['Postiche Soleil', 'blonde', 'radler', 2.5, 1.5, false, [['bottle33', '2026-11-15']]],
]

const FORMATS_TO_FIND: Readonly<Record<string, readonly string[]>> = {
  Postiche: ['slimCan33'],
  'La Factice Ambrée': ['can50'],
  'Trois Bobards': ['bottle33'],
}

const COMBINING_MARKS = /\p{Mn}/gu

const toFormat = ([format, day]: Scan) => ({
  format,
  volumeCentiliters: null,
  addedAt: `${day}T12:00:00Z`,
  correctableCode: null,
})

function toBeer([name, color, style, alcoholByVolume, rating, liked, scans]: SampleBeer) {
  const formats = scans.map(toFormat)
  return {
    id: name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase().replaceAll(' ', '-'),
    name,
    brand: name,
    variant: '',
    color,
    style,
    alcoholByVolume,
    addedAt: formats[0]?.addedAt,
    rating,
    liked,
    taste: { bitter: null, sweet: null, sour: null, fruity: null, roasted: null },
    formats,
    favoriteFormat: null,
    catalogPhoto: null,
    catalogPhotos: [],
    ownPhotos: [],
    missingPhotos: [],
    awaitedFields: [],
    knownFormats: [...scans.map(([format]) => format), ...(FORMATS_TO_FIND[name] ?? [])],
  }
}

export const SAMPLE_COLLECTION = {
  beers: SAMPLES.map(toBeer),
  favorites: ['postiche', 'la-factice-ambree', 'trois-bobards'],
  progress: {
    experience: 235,
    level: 5,
    levelProgress: 0.6,
    remainingExperience: 20,
    tier: 'copper',
  },
  tiers: [
    { tier: 'copper', level: 3, remainingExperience: 0 },
    { tier: 'silver', level: 6, remainingExperience: 20 },
    { tier: 'gold', level: 10, remainingExperience: 315 },
    { tier: 'ruby', level: 15, remainingExperience: 965 },
    { tier: 'emerald', level: 20, remainingExperience: 1865 },
    { tier: 'brewer', level: 30, remainingExperience: 4415 },
  ],
  firstTimes: {
    colors: ['blonde', 'white', 'amber', 'red', 'brown'],
    styles: ['lager', 'ipa', 'abbey', 'tripel', 'fruit'],
    brandCount: 23,
  },
  experienceGains: {
    newBeer: 10,
    newFormat: 5,
    newColor: 10,
    newStyle: 10,
    newBrand: 5,
    discoveredBeer: 20,
    newCode: 5,
    beerPhoto: 5,
    correction: 5,
  },
}
