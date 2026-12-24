import type { BadgeColor } from '../api/client'
import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import {
  CENTILITERS_PER_LITER,
  type BeerSize,
  type ContainerKind,
  type FormatKind,
} from '../domain/format'
import { MEMBER_LANGUAGES } from './languages'
import { pluralsIn } from './plurals'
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

const containerKinds: Record<ContainerKind, string> = {
  bottle: 'Bottle',
  can: 'Can',
  keg: 'Keg',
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

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })
const dayFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long' })

const colorGroups: Record<BeerColor, string> = {
  blonde: 'Blonde',
  white: 'White',
  amber: 'Amber',
  red: 'Red',
  brown: 'Brown',
  black: 'Black',
}

const beerSizes: Record<BeerSize, string> = {
  cl25: '25 cl',
  cl33: '33 cl',
  cl37: '37.5 cl',
  cl44: '44 cl',
  cl50: '50 cl',
  cl56: '56.8 cl',
  cl65: '65 cl',
  cl75: '75 cl',
  cl100: '1 L',
  moreThanOneLiter: 'Over 1 L',
}

const countOf = pluralsIn('en-US')
const beersCount = (count: number) => countOf(count, 'beer', 'beers')
const formatsCount = (count: number) => countOf(count, 'format', 'formats')

const errors: Record<ApiErrorCode, string> = {
  unexpected: 'Something went wrong on our side. Try again later.',
  invalidGtin: 'This barcode is not valid.',
  unknownGtin: 'This beer is not in the catalog yet',
  invalidEmail: 'Check your email address.',
  tooManyCodes: 'Wait a little before asking for another code.',
  emailNotSent: 'The email did not leave. Try again in a moment.',
  wrongCode: 'This is not the right code',
  expiredCode: 'This code no longer works. Ask for a new one.',
  adultsOnly: 'Décaps’ is for people aged 18 and over.',
  invalidUsername: '2 to 20 letters or digits, without spaces',
  usernameTaken: 'This username is already taken',
  signUpExpired: 'Sign in again to create your profile.',
  invalidPhoto: 'This photo does not work. Take it again.',
  invalidBeerName: 'Write the name of the beer, from 2 to 80 characters.',
  unknownBeer: 'This beer is no longer in the catalog. Write its name.',
  tooManyAdditions: 'You added 30 beers within a day. Try again in a few hours.',
  unknownMember: 'This member does not exist, or no longer does.',
  cannotFollowYourself: 'You cannot follow yourself.',
}

const badgeColors: Record<BadgeColor, string> = {
  black: 'Black',
  blonde: 'Blonde',
  amber: 'Amber',
  red: 'Red',
  brown: 'Brown',
  green: 'Green',
}

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })

export const en: Texts = {
  memberLanguage: MEMBER_LANGUAGES.en,
  common: {
    back: 'Back',
    unreachable: 'The server is not answering. Check your connection, then try again.',
    appName: "Décaps'",
    close: 'Close',
    loading: 'Loading',
    retry: 'Try again',
  },
  beer: {
    colors: beerColors,
    styles: beerStyles,
    containerKinds,
    formatKinds,
    alcohol: (percent) => `${decimalFormat.format(percent)}%`,
    volume: (centiliters) =>
      centiliters < CENTILITERS_PER_LITER
        ? `${decimalFormat.format(centiliters)} cl`
        : `${decimalFormat.format(centiliters / CENTILITERS_PER_LITER)} L`,
    photo: (kind, name) => `${kind} of ${name}`,
    rank: (position) => `${position}${ordinalSuffixes[ordinalRules.select(position)]}`,
    noun: 'beer',
    ratingLabel: 'Your rating',
    ratingNumber: (stars) => decimalFormat.format(stars),
    ratingValue: (stars) =>
      stars === null ? 'not rated yet' : `${decimalFormat.format(stars)} out of 5`,
    like: 'Like this beer',
  },
  errors,
  home: {
    promise: 'Scan your beers and compare your collection with your friends’.',
    signInByEmail: 'Get a code by email',
    signIn: 'I already have an account',
    betaTitle: 'Private beta',
    betaText: 'To sign up, open the invitation link you received.',
    legal:
      'For adults aged 18 and over. Alcohol abuse is dangerous for your health, drink in moderation.',
  },
  signIn: {
    emailTitle: 'Your email address',
    emailText: 'We send you a code to sign in, without a password.',
    email: 'Email',
    emailExample: 'name@example.com',
    sendCode: 'Get the code',
    codeTitle: 'Check your email',
    codeText: (email) => `We sent a code to ${email}. It lasts 10 minutes.`,
    code: '6-digit code',
    openSession: 'Sign in',
    resend: 'Send a new code',
    resent: 'New code sent',
    resendIn: (seconds) => `Send again in ${seconds} s`,
    changeEmail: 'Change address',
    expiredTitle: 'This code has expired',
    expiredText: 'It is no longer valid. Ask for a new code to sign in.',
    newCode: 'Get a new code',
    backHome: 'Back to home',
  },
  newProfile: {
    title: 'Create your profile',
    username: 'Username',
    usernameHint: 'Visible to your friends',
    badgeColor: 'Color of your badge',
    badgeColors,
    adult: 'I am 18 or over',
    adultHint: 'Tick the box to continue.',
    create: 'Create my profile',
  },
  profile: {
    memberSince: (date) => `Member since ${monthFormat.format(date)}`,
  },
  settings: {
    title: 'Settings',
    account: 'Account',
    signedInAs: (username) => `Signed in as ${username}`,
    signOut: 'Sign out',
  },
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
        description: 'This phone cannot read barcodes. You can type the code by hand.',
      },
    },
  },
  identify: {
    photoTitle: 'New code',
    photoText: 'Take a photo of the whole beer to add it to the catalog.',
    takePhoto: 'Take the photo',
    pickPhoto: 'Take a photo',
    noCameraTitle: 'Add a photo',
    noCameraText: 'The camera does not start here. Take the whole beer with the camera app.',
    checkTitle: 'Check the entry',
    checkText: 'Write its name and choose its format.',
    photo: 'Your photo of the beer',
    retakePhoto: 'Take the photo again',
    code: (printed) => `Code ${printed}`,
    name: 'Name of the beer',
    nameHint: 'The brand, then the name on the label',
    suggestions: 'Already in the catalog',
    knownBeer: 'It is already in the catalog. We add this code to it.',
    format: 'Format',
    chooseFormat: 'Choose',
    changeFormat: 'Change',
    formatText: 'Choose the one in your hand.',
    formatMissing: 'Choose its format.',
    add: 'Add to the catalog',
    neverSeen: 'Never seen before',
    thanks: 'Thank you, it was not in the catalog. We are checking its entry.',
  },
  typeCode: {
    title: 'Type the code',
    hint: 'The 8 or 13 digits written under the barcode.',
    digits: 'Digits of the code',
    count: (typed, expected) => `${countOf(typed, 'digit', 'digits')} of ${expected}`,
    wrongLength: 'It takes 8 or 13 digits',
    wrongCode: 'Check the digits, one of them is wrong',
    erase: 'Erase the last digit',
    confirm: 'Confirm the code',
  },
  codePhoto: {
    take: 'Take a photo of the code',
    unread: 'No readable code on this photo. Get closer, or type it.',
  },
  newBeer: {
    title: 'New beer',
    level: (level) => `Level ${level}`,
    remaining: (experience) => `${experience} XP to go`,
    earned: (experience) => `+${experience} XP`,
    seeCollection: 'See my collection',
    scanAnother: 'Scan another',
    seeBeer: 'See the beer',
    seeLevel: 'See my level',
  },
  newFormat: {
    title: 'New format',
    noun: 'formats',
    text: 'It still counts as one beer.',
  },
  alreadyOwned: {
    title: 'You have it',
    text: (date) => `Scanned on ${dateFormat.format(date)}. Your collection stays the same.`,
  },
  levelUp: {
    title: 'Level gained',
    level: 'Level',
    text: (level) => `You reached level ${level}`,
    next: (experience, level) => `${experience} XP to go before level ${level}.`,
  },
  whichFormat: {
    title: 'Which format?',
    text: (beer) => `This code of ${beer} has no format yet. Choose what you have in your hand.`,
    groups: { can: 'Cans', bottle: 'Bottles', large: 'Large formats' },
    confirm: 'Confirm this format',
  },
  pack: {
    title: 'Packs do not count',
    text: 'This barcode belongs to the pack. Scan a can or a bottle instead.',
    scanBeer: 'Scan a beer',
  },
  collection: {
    beers: beersCount,
    formats: formatsCount,
    rating: (stars) => `rated ${decimalFormat.format(stars)} out of 5`,
    liked: 'liked',
    remaining: (experience) => `${experience} XP to go`,
    arrange: 'Display and sort',
    filter: 'Filter',
    activeFilters: (count) => `Filter, ${countOf(count, 'active filter', 'active filters')}`,
    colors: 'Colors',
    all: (count) => `All ${count}`,
    colorGroups,
    layout: 'Display',
    layouts: { cards: 'Cards', list: 'List' },
    order: 'Sort by',
    orders: {
      newest: 'Newest',
      oldest: 'Oldest',
      bestRated: 'Best rated',
      name: 'Name, A to Z',
      strongest: 'Strongest',
      lightest: 'Lightest',
      largestFormat: 'Largest format',
    },
    filterGroups: {
      color: 'Color',
      container: 'Container',
      size: 'Size',
      opinion: 'Your rating',
      strength: 'Alcohol',
    },
    sizes: beerSizes,
    opinions: {
      liked: 'Liked',
      fourStars: '4 stars and up',
      threeStars: '3 stars and up',
      unrated: 'Not rated',
    },
    strengths: { light: 'Under 5%', medium: '5 to 7%', strong: 'Over 7%' },
    clear: 'Clear all',
    show: (count) => `See ${beersCount(count)}`,
    noMatchTitle: 'No beer matches',
    emptyTitle: 'Your collection is empty',
    emptyText: 'Tap Scan to uncap your first beer.',
    firstBeer: '1st beer',
    loadingTitle: 'Filling up',
    loadingText: 'Your collection is on its way, it can take a few seconds.',
    offlineHint: 'Your collection will show as soon as the connection is back.',
  },
  beerPage: {
    back: 'Back to the collection',
    unrated: 'Rate it',
    rate: 'Your rating',
    rateHint: 'Tap the same star again for a half.',
    removeRating: 'Remove',
    yourFormats: (count) => (count === 1 ? 'Your format' : `Your ${count} formats`),
    scannedOn: (date) => dayFormat.format(date),
    unsavedRating: 'Your rating is not saved',
    unsavedLike: 'Your heart is not saved',
    missing: 'This beer is not in your collection',
  },
  navigation: {
    label: 'Navigation',
    collection: 'Collection',
    activity: 'Activity',
    scan: 'Scan',
    friends: 'Friends',
    profile: 'Profile',
  },
  comingSoon: {
    title: 'This screen is on its way',
    description: 'It will come in a later version.',
  },
  errorPage: {
    title: 'Something went wrong',
    description: 'Reload the page to continue.',
    reload: 'Reload',
  },
  notFound: {
    title: 'Page not found',
    action: 'Back to home',
  },
  design: {
    title: 'Components',
    light: 'Light',
    dark: 'Dark',
    sampleBeer: 'La Factice Blonde',
    sampleStyle: 'Blonde, lager',
    longBeer: 'La Grande Factice Triple Houblonnée des Abbayes',
    longLabel: 'Keep all my choices for the next time I come back',
    longText:
      'A longer text, to check that nothing overflows when another language takes more room.',
    sampleMember: 'Lucas',
    primary: 'Main button',
    secondary: 'Secondary button',
    ghost: 'Quiet button',
    sheetOpen: 'Open the sheet',
    sheetTitle: 'Which one is it?',
    fieldLabel: 'Username',
    fieldHint: 'Visible to your friends',
    fieldError: 'This username is already taken',
    emptyTitle: 'Your collection is empty',
    emptyText: 'Scan your first beer.',
  },
}
