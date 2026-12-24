import type { BadgeColor } from '../api/client'
import type { ApiErrorCode } from '../api/errors'
import type { BeerColor, BeerStyle } from '../domain/beer'
import {
  CENTILITERS_PER_LITER,
  type BeerSize,
  type ContainerKind,
  type FormatKind,
} from '../domain/format'
import { dayNamesIn } from './days'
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
  additionsBlocked: 'You can no longer add beers to the catalog. You can still scan the others.',
  beerToCheck: 'This beer is still to check. Approve it first.',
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
    codeTextIfMember: (email) =>
      `If an account exists for ${email}, a code is on its way. It lasts 10 minutes.`,
    noAccount: 'No account yet? First open the invitation link you received.',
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
    averageRating: 'Average rating',
    noRating: 'No rating yet',
    uncolored: 'To be set',
    formatsHint: 'cans, bottles and kegs',
    levelHint: 'from scanning and helping the catalog',
    missing: 'This member does not exist',
    seeFriends: 'See my friends',
  },
  friends: {
    title: 'Friends',
    leaderboard: 'Leaderboard',
    leaderboardRule: 'We count different beers, never how many you drink.',
    you: 'You',
    following: (count) => countOf(count, 'friend', 'friends'),
    followers: (count) => countOf(count, 'follows you', 'follow you'),
    pile: (name, count) => `${name}, ${beersCount(count)}`,
    stacking: 'Stacking the caps',
    aloneTitle: 'Your pile is lonely',
    aloneText: 'Find your friends by username to compare your collections.',
    find: 'Find a friend',
    findByUsername: 'Find a friend by username',
    tooShort: 'Type at least 2 letters of their username.',
    nobodyTitle: 'Nobody with that username',
    nobodyText: 'Check the spelling, or type only the beginning.',
    follow: 'Follow',
    unfollow: 'Unfollow',
    followMember: (name) => `Follow ${name}`,
    unfollowMember: (name) => `Unfollow ${name}`,
    followingHint: 'You see their new beers in Activity, and their pile in the leaderboard.',
    noFollowingTitle: 'You follow nobody',
    followersHint: 'To see their beers, follow them back.',
    noFollowersTitle: 'Nobody follows you yet',
    noFollowersText: 'Give your username to your friends so they can find you.',
  },
  activity: {
    title: 'Activity',
    uncapped: (count) => `uncapped ${beersCount(count)}`,
    day: dayNamesIn('en-US'),
    more: (count) => (count > 1 ? `See the ${count} others` : 'See the other one'),
    loading: 'Your friends’ latest beers are on their way.',
    emptyTitle: 'Nothing new',
    emptyText: 'Follow your friends to see their latest beers here.',
  },
  settings: {
    title: 'Settings',
    account: 'Account',
    signedInAs: (username) => `Signed in as ${username}`,
    signOut: 'Sign out',
    deleteAccount: 'Delete my account',
    deleteAccountQuestion: 'Delete your account?',
    deleteAccountText: (username) =>
      `The account ${username}, its collection, ratings and favorites will be erased. This is final.`,
    keepAccount: 'Keep my account',
  },
  admin: {
    title: 'To check',
    visibility: 'Only you can see this',
    newBeers: 'New beer pages',
    newCodes: 'New barcodes',
    disputedCodes: 'Disputed codes',
    suggestedChanges: 'Suggested changes',
    addedBy: (day, member) =>
      member === null ? `${day}, deleted account` : `${day}, by ${member}`,
    seeAdditions: (member) => `See what ${member} added`,
    nothingTitle: 'Everything is checked',
    nothingText: 'What members add or suggest will show up here.',
    handledTitle: 'Already handled',
    handledText: 'There is nothing left to check here.',
    seeReviews: 'See the list',
    correctBeer: 'Correct the beer page',
    checkCode: 'Check the code',
    brand: 'Brand',
    variant: 'Variant',
    style: 'Style',
    strength: 'Strength',
    color: 'Beer color',
    format: 'Format',
    unknown: 'To be set',
    formatName: (kind, volume) => `${kind} ${volume}`,
    incomplete: 'It needs a brand, a variant, a color, and a strength like 5.5 if you know it.',
    approveBeer: 'Approve the beer page',
    approveCode: 'Approve the barcode',
    rejectBeer: {
      action: 'Delete the beer page',
      question: 'Delete this beer page?',
      text: 'It leaves the catalog with its barcode. Members who have it lose it from their collection.',
      keep: 'Keep the beer page',
    },
    rejectCode: {
      action: 'Reject the barcode',
      question: 'Reject this barcode?',
      text: 'It leaves the catalog. The beer page stays.',
      keep: 'Keep the barcode',
    },
    disputed: 'Disputed',
    proposed: 'Suggested',
    claimedName: (name, member) =>
      member === null
        ? `The right name, as suggested: ${name}`
        : `The right name, according to ${member}: ${name}`,
    claimText: 'From the next scan, this code gives the suggested page. Collections do not change.',
    approveClaim: 'Correct the code',
    rejectClaim: {
      action: 'Leave the code where it is',
      question: 'Leave this code where it is?',
      text: 'The dispute leaves the list, and the code keeps its current page.',
      keep: 'Keep the dispute',
    },
    changeTitle: 'Suggested change',
    fields: {
      name: 'Name',
      brand: 'Brand',
      variant: 'Variant',
      style: 'Style',
      color: 'Color',
      alcoholByVolume: 'Strength',
    },
    currentValue: 'On its page',
    proposedValue: 'Suggested',
    approveChange: 'Change the page',
    rejectChange: {
      action: 'Reject the change',
      question: 'Reject this change?',
      text: 'The page stays as it is.',
      keep: 'Keep the suggestion',
    },
    mergeThis: 'Merge with another',
    mergeTwo: 'Merge two beer pages',
    mergeWith: 'Merge with',
    merge: 'Merge',
    searchBeer: 'Search for a beer page',
    tooShort: 'Type at least 2 letters of its name.',
    noBeerTitle: 'No beer page with that name',
    noBeerText: 'Check the spelling, or type only the beginning.',
    entryFacts: (members, codes) =>
      `${countOf(members, 'member', 'members')}, ${countOf(codes, 'barcode', 'barcodes')}`,
    kept: 'We keep',
    removed: 'Goes away',
    mergeText: 'Barcodes and ratings move to the page we keep. Nobody loses their beer.',
    confirmMerge: 'Merge the pages',
    swap: 'Swap them',
    additions: 'What they added',
    additionCount: (added, rejected) =>
      `${countOf(added, 'beer page added', 'beer pages added')}, ${rejected} rejected`,
    latest: 'Latest additions',
    noAddition: 'Nothing added yet.',
    deletedBeer: 'Deleted beer page',
    statuses: { toCheck: 'To check', approved: 'Approved', rejected: 'Rejected' },
    block: 'Block their additions',
    blockHint: 'Blocking only prevents new beer pages.',
    blockQuestion: (member) => `Block additions from ${member}?`,
    blockText:
      'No new beer page from them. Their account, collection and ratings stay. Their pages to check stay in the list, and you can unblock them whenever you want.',
    cancel: 'Cancel',
    blocked: (date) => `Their additions have been blocked since ${dayFormat.format(date)}`,
    blockedHint: 'Beers already in the catalog can still be scanned.',
    unblock: 'Unblock their additions',
  },
  language: {
    title: 'Language',
    scope: 'It also applies to emails.',
    phone: 'Same as phone',
    today: { fr: 'French right now', en: 'English right now' },
    limits: 'Beer names and what members write are not translated.',
  },
  about: {
    title: 'About',
    privacy: 'Privacy',
    legalNotice: 'Legal notice',
  },
  privacy: {
    summary:
      'Décaps’ keeps what your collection needs, and nothing for advertising. You can erase everything from the settings.',
    owner: {
      title: 'Who looks after your data',
      text: (name) => `${name}, who created Décaps’. For any question, write to this address:`,
    },
    sections: [
      {
        title: 'What Décaps’ keeps',
        paragraphs: [
          'This data is there to provide the app. Without it, you cannot have an account. You also confirm that you are 18 or over, without giving your date of birth.',
        ],
        entries: [
          {
            name: 'Your profile',
            text: 'Your username, badge color, language and the date you joined, until the account is deleted.',
          },
          {
            name: 'A fingerprint of your email address',
            text: 'It is there to recognize you, and the address cannot be read from it. It stays until the account is deleted.',
          },
          {
            name: 'Your collection',
            text: 'The beers you scanned, your ratings and your hearts, until you remove them or delete your account.',
          },
          {
            name: 'The friends you follow',
            text: 'For the leaderboard and the activity, until you stop following them or delete your account.',
          },
          {
            name: 'The beers you add to the catalog',
            text: 'Their name and your photo, which helps to prepare the entry and which other members do not see. All of it stays, without your name, after the account is deleted.',
          },
          {
            name: 'The mistakes you report on a beer',
            text: 'What you suggest, until you suggest something else. All of it stays, without your name, after the account is deleted.',
          },
          {
            name: 'Your sessions and the codes we sent',
            text: 'For security. They are erased the night after they expire, one day later for the codes.',
          },
        ],
      },
      {
        title: 'What other members see',
        paragraphs: [
          'Your username, your badge, your collection and your ratings. Never your email address.',
        ],
        entries: [],
      },
      {
        title: 'The camera',
        paragraphs: [
          'It reads the barcode directly on your phone. The picture of the scan is not sent.',
        ],
        entries: [],
      },
      {
        title: 'Who else receives data',
        paragraphs: [
          'For Resend, sending data to the United States is covered by the standard contractual clauses of the European Commission.',
        ],
        entries: [
          {
            name: 'Google Cloud and Firebase',
            text: 'The app, the photos and the technical logs, with your IP address, kept for 30 days. In Belgium, and on the worldwide network of Google to show the pages.',
          },
          { name: 'Neon', text: 'The database, in Germany.' },
          {
            name: 'Resend',
            text: 'Your email address and the code we sent, kept for 30 days in the United States.',
          },
          {
            name: 'Sentry',
            text: 'The error reports, without your identity or your IP address, kept for 90 days at most, in Germany.',
          },
          {
            name: 'Google, if you sign in with it',
            text: 'The fact that you sign in to Décaps’, under the rules of Google.',
          },
          {
            name: 'Anthropic',
            text: 'The photos of beers that you suggest, to prepare their page. They are kept in the United States.',
          },
        ],
      },
      {
        title: 'No advertising, no tracking',
        paragraphs: [
          'Décaps’ uses no audience measurement and no advertising tool. The only cookie keeps you signed in. Your phone also remembers a few choices, such as the language.',
        ],
        entries: [],
      },
      {
        title: 'Backups',
        paragraphs: [
          'The database is copied every night, and the copy is kept for 30 days. After you delete your account, your data therefore leaves the backups after 30 days.',
        ],
        entries: [],
      },
    ],
    rights: {
      title: 'Your rights',
      paragraphs: [
        'You can ask to see your data, correct it, get a copy, limit its use or erase it. You delete your account yourself in the settings. For the rest, write to the address above.',
        'Security and technical logs rely on our legitimate interest in protecting the app.',
        'If the answer does not suit you, you can turn to the CNIL, the French data protection authority.',
      ],
      complaint: 'Write to the CNIL',
    },
  },
  legalNotice: {
    publisher: 'Publisher',
    publisherText: (name) => `${name}, in a personal and non-professional capacity.`,
    host: 'Host',
    sections: [
      {
        title: 'Content',
        paragraphs: [
          'The names and brands of beers belong to their owners. Décaps’ has no link with the breweries and sells nothing.',
        ],
        entries: [],
      },
      {
        title: 'Alcohol',
        paragraphs: [
          'The app is for people aged 18 and over. Alcohol abuse is dangerous for your health, drink in moderation.',
        ],
        entries: [],
      },
    ],
  },
  installation: {
    open: 'Install the app',
    title: 'Install Décaps’',
    ways: {
      offer: 'It opens in full screen from your home screen.',
      safari: 'On iPhone, it happens in Safari.',
      menu: 'Open the menu of your browser, then choose “Install” or “Add to Home screen”. In Safari on a Mac, it is “Add to Dock”.',
    },
    steps: ['Tap Share, sometimes tucked behind the three dots', 'Choose “Add to Home Screen”'],
    install: 'Install',
    later: 'Later',
    understood: 'Got it',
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
    blockedTitle: 'Your additions are blocked',
    blockedText:
      'This beer is not in the catalog, and you can no longer create a beer page. The other beers can still be scanned.',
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
  removal: {
    open: 'Remove a format or the beer',
    whatToRemove: 'What do you want to remove?',
    beerAndFormats: (name, count) => `${name}, ${count} formats`,
    scannedOn: (date) => `Scanned on ${dayFormat.format(date)}`,
    removeFormat: (format) => `Remove ${format}`,
    removeWholeBeer: 'Remove the whole beer',
    removeThis: (name) => `Remove ${name}?`,
    warning: 'Your rating and your heart will be erased. You will have 6 seconds to undo.',
    removeBeer: 'Remove the beer',
    keepBeer: 'Keep the beer',
    beerRemoved: (name) => `${name} is removed`,
    formatRemoved: (format) => `Format removed: ${format}`,
    levelLost: (level) => `You are back to level ${level}.`,
    undo: 'Undo',
    beerNotRemoved: (name) => `${name} is not removed`,
    formatNotRemoved: (format) => `Format not removed: ${format}`,
    notGivenBack: 'The undo is not saved',
  },
  navigation: {
    label: 'Navigation',
    collection: 'Collection',
    activity: 'Activity',
    scan: 'Scan',
    friends: 'Friends',
    profile: 'Profile',
  },
  outage: {
    title: 'Oops, it spilled over',
    offline: 'Check your connection, then try again.',
    serverDown: 'The server is not answering. Try again in a moment.',
    unexpected: 'Something went wrong. Try again in a moment.',
    broken: 'Something went wrong. Reload the page to carry on.',
    reload: 'Reload',
  },
  opening: {
    motto: 'One more beer scanned, one more cap',
    slow: 'The server is waking up, just a few more seconds.',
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
