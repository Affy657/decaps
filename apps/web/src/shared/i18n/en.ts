import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle, Container } from '../domain/beer'
import type { Texts } from './texts'

const decimalFormat = new Intl.NumberFormat('en-US')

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

const containers: Record<Container, string> = {
  can33: '33 cl can',
  can50: '50 cl can',
  bottle25: '25 cl bottle',
  bottle33: '33 cl bottle',
  bottle75: '75 cl bottle',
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
    containers,
    alcohol: (percent) => `${decimalFormat.format(percent)}%`,
    volume: (centiliters) => `${decimalFormat.format(centiliters)} cl`,
    ratingLabel: 'Your rating',
    ratingValue: (stars) => `${decimalFormat.format(stars)} out of 5`,
    like: 'Like this beer',
  },
  errors,
  scan: {
    title: 'Scan a beer',
    intro: 'Start the camera and aim at the barcode.',
    start: 'Start the camera',
    aim: 'Aim at the barcode',
    again: 'Scan another beer',
    serverDown: 'The server is not responding',
    offline: 'No connection',
    offlineHint: 'The beer will show up as soon as you are back online.',
    errors: {
      'camera-denied': 'Allow the camera to scan.',
      'camera-missing': 'No camera found.',
      'insecure-context': 'The camera needs an https address.',
      'camera-failed': 'The camera does not start.',
      'reader-failed': 'This phone cannot read barcodes.',
    },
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
    sampleStyle: 'Blonde, abbey beer',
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
