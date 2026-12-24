import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import type { FormatKind } from '../domain/format'
import type { Texts } from './texts'

const decimalFormat = new Intl.NumberFormat('en-US')
const ordinalRules = new Intl.PluralRules('en-US', { type: 'ordinal' })
const ordinalSuffixes: Record<Intl.LDMLPluralRule, string> = {
  zero: 'th',
  one: 'st',
  two: 'nd',
  few: 'rd',
  many: 'th',
  other: 'th',
}

const beerColors: Record<BeerColor, string> = {
  blonde: 'Blonde',
  white: 'White',
  amber: 'Amber',
  red: 'Red',
  brown: 'Brown',
  black: 'Black',
}

const beerStyles: Record<BeerStyle, string> = {
  lager: 'lager',
  paleAle: 'pale ale',
  ipa: 'IPA',
  abbey: 'abbey beer',
  trappist: 'Trappist',
  tripel: 'tripel',
  farmhouse: 'farmhouse ale',
  stout: 'stout',
  sour: 'sour beer',
  fruit: 'fruit beer',
  radler: 'radler',
}

const formatKinds: Record<FormatKind, string> = {
  slimCan: 'Slim can',
  can: 'Can',
  bottle: 'Bottle',
  stubbyBottle: 'Stubby bottle',
  magnum: 'Magnum',
  jeroboam: 'Jeroboam',
  keg: 'Keg',
}

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Something went wrong on our side. Try again later.',
  invalidGtin: 'This barcode is not valid.',
  unknownGtin: 'This beer is not in the catalog yet',
}

export const en: Texts = {
  common: {
    appName: "Décaps'",
    close: 'Close',
    loading: 'Loading',
    retry: 'Try again',
  },
  beer: {
    colors: beerColors,
    styles: beerStyles,
    formatKinds,
    alcohol: (percent) => `${decimalFormat.format(percent)}%`,
    volume: (centiliters) => `${decimalFormat.format(centiliters)} cl`,
    photo: (kind, name) => `${kind} of ${name}`,
    rank: (position) => `${position}${ordinalSuffixes[ordinalRules.select(position)]}`,
    noun: 'beer',
    ratingLabel: 'Your rating',
    ratingValue: (stars) => `${decimalFormat.format(stars)} out of 5`,
    like: 'Like this beer',
  },
  errors,
  scan: {
    title: 'Allow the camera',
    intro: 'It reads the barcode of your beers.',
    start: 'Start the camera',
    aim: 'Aim at the barcode',
    aimHint: 'It reads by itself',
    again: 'Scan another beer',
    serverDown: 'The server is not responding',
    offline: 'No connection',
    offlineHint: 'The beer will show up as soon as you are back online.',
    errors: {
      'camera-denied': {
        title: 'The camera is blocked',
        description: 'Open the settings of your phone, then allow the camera for Décaps’.',
      },
      'camera-missing': {
        title: 'No camera found',
        description: 'Open Décaps’ on your phone to scan.',
      },
      'insecure-context': {
        title: 'Address not secure',
        description: 'Open Décaps’ from its usual link.',
      },
      'camera-failed': {
        title: 'The camera does not start',
        description: 'Close the other apps that use it, then try again.',
      },
      'reader-failed': {
        title: 'Cannot read codes',
        description: 'Update your phone, then try again.',
      },
    },
  },
  newBeer: {
    title: 'New beer',
    level: (level) => `Level ${level}`,
    remaining: (experience) => `${experience} XP to go`,
    friendHasIt: (friend) => `${friend} has it too`,
    seeCollection: 'See my collection',
    scanAnother: 'Scan another',
  },
  collection: {
    title: 'Your collection is coming',
    description: 'The beers you scan will show up here.',
  },
  errorPage: {
    title: 'Something went wrong',
    description: 'Reload the page to continue.',
    reload: 'Reload',
  },
  notFound: {
    title: 'Page not found',
    action: 'Back to scanning',
  },
  design: {
    title: 'Components',
    light: 'Light',
    dark: 'Dark',
    sampleBeer: 'La Factice Blonde',
    sampleStyle: 'Blonde, lager',
    samplePlayer: 'Lucas',
    primary: 'Main button',
    secondary: 'Secondary button',
    ghost: 'Quiet button',
    sheetOpen: 'Open the sheet',
    sheetTitle: 'Which one is it?',
    sheetText: 'Pick the right beer.',
    fieldLabel: 'Username',
    fieldHint: 'Visible to your friends',
    fieldError: 'This username is already taken',
    emptyTitle: 'Your collection is empty',
    emptyText: 'Scan your first beer.',
  },
}
