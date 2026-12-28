import { dayInSentenceIn } from '../days'
import { browserNames, systemNames } from '../deviceNames'
import { countOf, dateFormat, dayFormat, numberFormat } from '../englishWording'
import type { PageTexts } from '../pageTexts'

const dayInSentence = dayInSentenceIn('en-US')
const euroFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' })
const levelFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1 })
const timeFormat = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' })

export const en: PageTexts = {
  admin: {
    queues: {
      reports: 'Reported profiles',
      newBeers: 'New beer pages',
      newCodes: 'New barcodes',
      photos: 'Photos sent',
      claims: 'Disputed codes',
      changes: 'Suggested changes',
      feedback: 'Feedback from members',
      incompleteBeers: 'Beers to complete',
      incompleteBreweries: 'Breweries to complete',
    },
    navigation: 'Admin',
    everything: 'See everything',
    catalog: 'Catalog',
    countOnly: (count) => numberFormat.format(count),
    seeAll: (count) => `See all ${numberFormat.format(count)}`,
    firstOnes: (shown, count) => `The first ${shown} out of ${numberFormat.format(count)}`,
    nextOnes: (count) => (count > 1 ? `See the next ${count}` : 'See the next one'),
    blank: 'No data',
    gaps: (names) => `Missing: ${[...names].join(', ')}`,
    beerGaps: {
      brand: 'brand',
      variant: 'variant',
      style: 'style',
      color: 'color',
      alcoholByVolume: 'strength',
      format: 'format',
      photo: 'photo',
      brewery: 'brewery',
      story: 'story',
    },
    breweryGaps: { city: 'city', foundedIn: 'founding year', story: 'story' },
    memberCount: (members) => countOf(members, 'member', 'members'),
    beerCount: (beers) => countOf(beers, 'beer', 'beers'),
    addedBy: (day, member) =>
      member === null ? `${day}, deleted account` : `${day}, by ${member}`,
    nothingTitle: 'Everything is up to date',
    nothingText: 'What members add and the pages to complete will show up here.',
    handledTitle: 'Already handled',
    handledText: 'There is nothing left to check here.',
    seeReviews: 'See the list',
    photoAndCodes: 'Photo and barcodes',
    saveBeer: 'Save the beer page',
    saved: 'Saved.',
    info: 'Info',
    saveInfo: 'Save the info',
    storyIn: { french: 'Story in French', english: 'Story in English' },
    storyLength: (length, longest) => `${length} out of ${longest}`,
    incompleteStory: 'Fill in the story in both languages, or leave both empty.',
    addBrewery: 'Add a brewery',
    saveBrewery: 'Save the brewery',
    noBrewery: 'No brewery so far',
    searchBrewery: 'Search for a brewery',
    noBreweryFound: 'No brewery with that name',
    missingBrewery: 'This brewery does not exist',
    breweryFacts: { country: 'Country', name: 'Name', city: 'City', foundedIn: 'Founded in' },
    incompleteBrewery:
      'Give at least a name and a country. The year has four digits, like 1897. For the story, fill in both languages or leave both empty.',
    enlargePhoto: 'Enlarge the photo',
    sentPhoto: 'Photo sent',
    seeProfile: 'See their profile',
    addPhoto: 'Add a photo',
    changePhoto: 'Change the photo',
    codes: 'Barcodes',
    noCode: 'No barcode leads to this beer page.',
    pack: 'Pack',
    saveCode: 'Save the code',
    detachCode: {
      action: 'Detach the code',
      question: 'Detach this code?',
      text: 'At the next scan, this code will be unknown and will need a new beer page. Collections do not change.',
      keep: 'Keep the code',
    },
    brand: 'Brand',
    variant: 'Variant',
    style: 'Style',
    strength: 'Strength',
    color: 'Beer color',
    format: 'Format',
    unknown: 'To be set',
    formatName: (kind, volume) => `${kind} ${volume}`,
    incomplete: 'It needs a brand, a variant, a color, and a strength like 5.5 if you know it.',
    checkPhoto: 'Check the photo',
    approveAddition: {
      newBeer: 'Approve the beer page',
      newCode: 'Approve the barcode',
      photo: 'Approve the photo',
    },
    rejectAddition: {
      newBeer: {
        action: 'Delete the beer page',
        question: 'Delete this beer page?',
        text: 'The page and its barcode will be removed from the catalog. Members who have this beer will lose it from their collection.',
        keep: 'Keep the beer page',
      },
      newCode: {
        action: 'Reject the barcode',
        question: 'Reject this barcode?',
        text: 'This code will be removed from the catalog. The beer page stays.',
        keep: 'Keep the barcode',
      },
      photo: {
        action: 'Reject the photo',
        question: 'Reject this photo?',
        text: 'The photo will be deleted. The beer page stays, and the app will ask for a photo again.',
        keep: 'Keep the photo',
      },
    },
    deleteBeer: {
      action: 'Delete the beer page',
      question: 'Delete this beer page?',
      text: (members) =>
        members === 0
          ? 'The page and its barcodes will be removed from the catalog. No member has this beer. This is final.'
          : `The page and its barcodes will be removed from the catalog. ${countOf(members, 'member', 'members')} will lose this beer and its rating. This is final.`,
      keep: 'Keep the beer page',
    },
    disputed: 'Disputed',
    proposed: 'Suggested',
    claimedName: (name, member) =>
      member === null
        ? `The right name, as suggested: ${name}`
        : `The right name, according to ${member}: ${name}`,
    claimText:
      'From the next scan, this code will open the suggested page. Collections do not change.',
    approveClaim: 'Correct the code',
    rejectClaim: {
      action: 'Leave the code where it is',
      question: 'Leave this code where it is?',
      text: 'The dispute will be removed from the list. The code keeps its current page.',
      keep: 'Keep the dispute',
    },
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
    severalChanges: (day, count) => `${day}, ${countOf(count, 'change', 'changes')}`,
    accept: 'Accept',
    reject: 'Reject',
    approveChange: 'Change the page',
    approveChanges: (accepted, all) =>
      accepted === all ? 'Accept everything' : `Accept ${accepted} of ${all}`,
    rejectChanges: {
      action: 'Reject everything',
      question: 'Reject all these changes?',
      text: 'The page stays as it is.',
      keep: 'Keep the suggestion',
    },
    rejectChange: {
      action: 'Reject the change',
      question: 'Reject this change?',
      text: 'The page stays as it is.',
      keep: 'Keep the suggestion',
    },
    reported: {
      photo: (day) => `${day}, photo reported`,
      username: (day) => `${day}, username reported`,
      description: (day) => `${day}, description reported`,
    },
    removeContent: {
      action: 'Remove this content',
      question: 'Remove this content?',
      keep: 'Keep this content',
    },
    removalEffects: {
      photo: 'Their photo is erased. The member keeps their account and collection.',
      username:
        'A neutral username takes its place. The member keeps their account and collection.',
      description: 'Their description is erased. The member keeps their account and collection.',
    },
    noLongerShown: 'No longer shown',
    acceptReport: {
      action: 'Accept the report',
      question: 'Accept the report?',
      text: 'There is nothing left to remove, but you can give a strike.',
      keep: 'Cancel',
    },
    ignoreReport: 'Ignore the report',
    abusiveReport: {
      action: 'Abusive report',
      question: 'Abusive report?',
      text: 'The profile stays as it is. The members who reported it receive a strike.',
      keep: 'Cancel',
    },
    received: {
      idea: (day) => `${day}, an idea`,
      problem: (day) => `${day}, a problem`,
      other: (day) => `${day}, something else`,
    },
    handleFeedback: 'Mark as handled',
    mergeThis: 'Merge with another',
    mergeWith: 'Merge with',
    merge: 'Merge',
    searchBeer: 'Search for a beer page',
    tooShort: 'Type at least 2 letters of its name.',
    noBeer: 'No beer so far',
    noBeerTitle: 'No beer page with that name',
    noBeerText: 'Check the spelling, or type only the beginning.',
    entryFacts: (members, codes) =>
      `${countOf(members, 'member', 'members')}, ${countOf(codes, 'barcode', 'barcodes')}`,
    kept: 'We keep',
    removed: 'Goes away',
    mergeText: 'Barcodes and ratings move to the page we keep. Nobody loses their beer.',
    confirmMerge: 'Merge the pages',
    swap: 'Swap them',
    additionCount: (added, rejected) =>
      `${countOf(added, 'beer page added', 'beer pages added')}, ${rejected} rejected`,
    latest: 'Latest additions',
    noAddition: 'Nothing added yet.',
    deletedBeer: 'Deleted beer page',
    statuses: { toCheck: 'To check', approved: 'Approved', rejected: 'Rejected' },
    block: 'Block their additions',
    blockQuestion: (member) => `Block additions from ${member}?`,
    blockText:
      'This member will no longer be able to add beer pages. They keep their account, collection and ratings. Their pages to check stay in the list, and you can unblock them whenever you want.',
    cancel: 'Cancel',
    blocked: (date) => `Their additions have been blocked since ${dayFormat.format(date)}`,
    blockedUntil: (date) => `Their additions are blocked until ${dayFormat.format(date)}`,
    unblock: 'Unblock their additions',
    suspended: (deletion) =>
      `Their account is suspended. It will be deleted on ${dayFormat.format(deletion)}.`,
    suspendedAccounts: 'Suspended accounts',
    deletedOn: (deletion) => `Deleted on ${dayFormat.format(deletion)}`,
    suspendNow: 'Suspend right away',
    strike: 'Strike',
    strikes: 'Strikes',
    noStrike: 'No strike.',
    withoutStrike: 'None',
    chooseReason: 'Choose a reason',
    strikeDates: (given, expires) =>
      `Given on ${dayFormat.format(given)}, counts until ${dayFormat.format(expires)}`,
    nextStrikes: {
      warning: 'This is their first strike, a simple warning.',
      additionsBlocked: 'Their additions will also be blocked for 30 days.',
      accountSuspended: 'Their account will be suspended, then deleted after 30 days.',
    },
    giveStrike: {
      action: 'Give a strike',
      question: (member) => `Give ${member} a strike?`,
      text: 'Don’t give a strike for an honest mistake. You can take it back whenever you want.',
      keep: 'Cancel',
    },
    takeBackStrike: {
      action: 'Take back',
      question: 'Take back this strike?',
      text: 'This strike will no longer count. If it blocked their additions or suspended their account, that stops too.',
      keep: 'Keep the strike',
    },
  },
  styleGuide: {
    what: 'What it is',
    origin: 'Where it comes from',
    yourBeers: 'Your beers',
    none: 'You have none in your collection.',
    seeInCollection: 'See in my collection',
    otherStyles: 'The other styles',
    styles: {
      lager: {
        what: 'A beer that ferments in the cold, then rests in a cool place. It is the most common family in the world, and pilsner is part of it. It usually tastes clean, with few fruit aromas.',
        origin:
          'From Bavaria, where people were already brewing it in the 15th century. In German, “Lager” means “storeroom”, because the beer waited in cool cellars. The first pale lager was brewed in 1842 in Plzeň, now in Czechia.',
      },
      paleAle: {
        what: 'A golden or copper beer that ferments warmer than a lager. You can taste both the grain and the hops, and the bitterness is moderate.',
        origin:
          'From England, around 1700. Grain dried with coke, a fuel made from coal, gave a paler beer than the others, hence the name. American brewers made a version with citrus aromas around 1980.',
      },
      ipa: {
        what: 'A pale ale with a lot more hops, the plant that makes beer bitter. Depending on the variety, they also bring aromas of citrus, pine or tropical fruit. IPA stands for India Pale Ale.',
        origin:
          'From England, in the late 18th century. London brewers were sending beer to India, and the hops helped it keep during the trip. American brewers made it popular again from the 1970s on.',
      },
      abbey: {
        what: 'A beer in the spirit of the ones that monks make, blond or brown, often full-bodied, with notes of fruit and spice. An ordinary brewery usually makes it.',
        origin:
          'Mostly from Belgium. It carries the name of an abbey, which may or may not still exist. Since the late 1990s, a Belgian label has marked the beers that have a real link with their abbey and pay it money.',
      },
      trappist: {
        what: 'A beer made in a Trappist abbey or right next to it, under the supervision of the monks or nuns. The word says nothing about the taste, since some are blond, brown, light or strong.',
        origin:
          'The Trappist order was born at La Trappe Abbey, in Normandy, but its best-known breweries are in Belgium. Since 1997, an association has protected their name. The profits go to the community and to charity.',
      },
      tripel: {
        what: 'A strong golden beer, usually between 7.5 and 9.5%. It is dry and a little spicy, with fruity notes that come from the yeast.',
        origin:
          'From Belgium. Westmalle Abbey gave this name to its strongest beer in 1956, and other breweries took it up. Nobody knows where the word comes from. It may come from the three crosses marked on casks of strong beer.',
      },
      farmhouse: {
        what: 'A beer that tastes mostly of grain, often amber, with discreet hops. The French call it “bière de garde”, a beer to keep, because it matures before you drink it.',
        origin:
          'From farms in northern France and in Hainaut, in Belgium. They brewed in winter and spring, because the summer heat upset the yeast. The last beers of the season were stronger, so that they would keep through the warm months.',
      },
      stout: {
        what: 'A black beer that tastes of coffee and dark chocolate, because the grain is heavily roasted. Its color says nothing about its strength, and some are light.',
        origin:
          'From London, in the 18th century. “Stout” meant “strong” and was used for the strongest porters. Porter was the brown beer that the porters of the city drank. Ireland then made stout its specialty.',
      },
      sour: {
        what: 'An acidic beer, sometimes as sharp as lemon juice. The taste comes from bacteria of the same family as those in yogurt, which turn part of the sugar into acid.',
        origin:
          'From several places. Near Brussels, lambic ferments with the yeast and bacteria in the air. In Germany, gose from Goslar is slightly salty, and Berliner Weisse comes from Berlin.',
      },
      fruit: {
        what: 'A beer with added fruit, whole, puréed or as juice. It is sweet or sour, depending on the beer it starts from and the sugar that is left.',
        origin:
          'Kriek, from the Brussels area, is one of the oldest. Sour cherries spend several months in lambic, and “kriek” means “cherry” in Flemish. People were already putting fruit in beer before hops became the rule.',
      },
      radler: {
        what: 'A mix of beer and lemon soda, often half and half. It therefore has less alcohol than the beer used to make it.',
        origin:
          'People in Bavaria were already drinking it around 1900, under the name Radler, which means “cyclist”. The story goes that an innkeeper invented it for cyclists near Munich in 1922, but older texts mention it.',
      },
    },
  },
  calculators: {
    title: 'Calculators',
    whichBeer: 'Which beer?',
    choose: 'Choose from my collection',
    change: (beer) => `Change the beer: ${beer}`,
    otherBeer: 'Not in my collection',
    withDetail: (text, detail) => `${text}, ${detail}`,
    volume: 'Amount (cl)',
    volumeProblem: 'Write a number like 33.',
    strength: 'Strength (%)',
    strengthProblem: 'Write a strength like 5.5.',
    price: 'Price (€)',
    priceProblem: 'Write a price like 2.50.',
    unitPrice: 'One unit costs',
    contains: (units) => `This beer holds ${units}.`,
    missing: {
      both: 'Choose a beer and write its price.',
      beer: 'Now choose a beer.',
      price: 'Write the price of this beer.',
    },
    typedNumber: String,
    amount: (euros) => euroFormat.format(euros),
    withoutAlcohol: 'There is no alcohol in this beer, so there is no price to work out.',
  },
  bloodAlcohol: {
    privacy:
      'Your weight and what you drank stay on your phone. After two days, a beer goes away when you open the app again, and everything goes away when you sign out.',
    estimateAt: (now) => `Estimate at ${timeFormat.format(now)}`,
    range: (lowest, highest) =>
      lowest === 0
        ? `Up to ${levelFormat.format(highest)}\u00a0g/L`
        : `${levelFormat.format(lowest)} to ${levelFormat.format(highest)}\u00a0g/L`,
    dangerous: 'May be above 3\u00a0g/L',
    rising: 'Your level may still go up.',
    warning: 'If you drank, do not drive, even with a low figure.',
    missing: {
      both: 'Write your weight, then add what you drank.',
      weight: 'Your weight is missing.',
      drinks: 'Now add what you drank.',
    },
    drinks: 'What you drank',
    weight: 'Your weight (kg)',
    weightProblem: 'Write a weight between 30 and 250.',
    add: 'Add what I drank',
    save: 'Add',
    time: 'Time',
    timeProblem: 'Choose the time.',
    hoursAgo: (hours) => (hours === 0 ? 'Now' : `${hours}\u00a0h ago`),
    unnamed: 'Beer',
    facts: (time, volume, strength) => `${time}, ${volume} at\u00a0${strength}`,
    drunkAt: (day, moment) => `${day} at ${timeFormat.format(moment)}`,
    remove: (name) => `Remove ${name}`,
    full: (most) => `You can add ${most} beers at most. Remove one to add another.`,
    method: 'Understand the estimate',
  },
  alcoholFacts: {
    title: 'Facts about alcohol',
    source: (name) => `Source: ${name}`,
    keyFigure: ({ name, value }) => `${name} ${value}`,
    call: (phoneNumber) => `Call ${phoneNumber}`,
    checkedOn: (date) => `Figures checked on ${dateFormat.format(date)}.`,
    topics: {
      driving: {
        title: 'Driving in France',
        figures: [
          { name: 'Forbidden from', value: '0.5\u00a0g/L' },
          { name: 'New license, from', value: '0.2\u00a0g/L' },
        ],
        paragraphs: [
          'If you have been drinking, do not drive. Let someone who drank nothing take the wheel, or sleep there.',
          'With a probationary license or as an accompanied learner, a single unit of alcohol can be enough to reach the limit.',
          'From there, you lose 6\u00a0points and usually pay a €135 fine. From 0.8\u00a0g/L, it is a criminal offense: up to 3\u00a0years in prison and a €9,000 fine.',
        ],
      },
      unwellFriend: {
        title: 'A friend is unwell',
        figures: [],
        paragraphs: [
          'If they are unusually drowsy, lay them on their side, in the recovery position. Cover them, talk to them and stay with them.',
          'If they don’t answer, breathe badly or have cold skin, call right away. Call too if you have any doubt.',
        ],
      },
      unit: {
        title: 'A unit of alcohol',
        figures: [
          { name: 'Pure alcohol', value: '10\u00a0g' },
          { name: 'Beer at 5%', value: '25\u00a0cl' },
        ],
        paragraphs: ['A 50\u00a0cl can at 8% already counts for 3.2 units of alcohol.'],
      },
      soberingUp: {
        title: 'Sobering up',
        figures: [
          { name: 'One unit adds', value: '0.20 to 0.25\u00a0g/L' },
          { name: 'One hour removes', value: '0.10 to 0.15\u00a0g/L' },
        ],
        paragraphs: [
          'Only time brings the level down. Coffee and other tricks change nothing.',
          'These are averages, and your body may react differently. Never use them to decide to drive.',
        ],
      },
      levelFormula: {
        title: 'The formula',
        figures: [
          { name: 'A beer adds', value: 'alcohol\u00a0(g) ÷ weight ÷ 0.5\u00a0to\u00a00.6' },
          { name: 'One hour removes', value: '0.10 to 0.15\u00a0g/L' },
        ],
        paragraphs: [
          'Alcohol spreads through the water of the body. On average, that is 0.5\u00a0liter per kilo for a woman and 0.6 for a man.',
          'The low end of the range takes the most favorable averages, and the high end the least favorable. What you ate, your age or your health can put you outside this range, so your real level may be higher.',
          'Alcohol takes up to an hour to reach the blood, so your level may go up after your last beer.',
        ],
      },
      health: {
        title: 'Lowering the risks',
        figures: [
          { name: 'A day, at most', value: '2 units' },
          { name: 'A week, at most', value: '10 units' },
          { name: 'Without alcohol, at least', value: '2 days a week' },
        ],
        paragraphs: [
          'Do not drink alcohol while pregnant or breastfeeding, with some medicines, or if you drive.',
        ],
      },
      talking: {
        title: 'Talking about it',
        figures: [],
        paragraphs: [
          'For you or someone close, Alcool info service answers in French every day from 8\u00a0am to 11\u00a0pm. The call is anonymous, at the normal rate.',
        ],
      },
    },
  },
  devices: {
    info: 'If you do not recognize a device, disconnect it, then change the password of your mailbox or of your Google account.',
    systems: { ...systemNames, macOrIpad: 'Mac or iPad' },
    browsers: browserNames,
    unknown: 'Unknown device',
    current: 'This device',
    lastVisit: (day, now) => `Last visit: ${dayInSentence(day, now)}`,
    signedInOn: (date) => `Signed in on ${dayFormat.format(date)}`,
    disconnect: 'Disconnect',
    disconnectOne: (name) => `Disconnect ${name}`,
    question: 'Disconnect this device?',
    text: (name) =>
      `To open your account on this device again (${name}), you will have to sign in.`,
    keep: 'Keep it signed in',
    disconnectOthers: 'Disconnect all the others',
    questionOthers: 'Disconnect all the other devices?',
    textOthers: (count) =>
      `Your account stays open here. You will have to sign in again on ${countOf(count, 'other device', 'other devices')}.`,
    keepOthers: 'Keep them signed in',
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
  privacy: {
    summary:
      'Décaps’ only keeps what the app needs to work, and does not use it for advertising. You can delete your account from the settings.',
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
            text: 'Your username, badge color, language and the date you joined, until the account is deleted. Your photo and your description, if you add them, until you remove them.',
          },
          {
            name: 'A fingerprint of your email address',
            text: 'It is there to recognize you, and the address cannot be read from it. It stays until the account is deleted.',
          },
          {
            name: 'Your collection',
            text: 'The beers you scanned, your ratings, the tastes you note and your hearts, until you remove them or delete your account.',
          },
          {
            name: 'The friends you follow',
            text: 'For the leaderboard and the activity, until you stop following them or delete your account.',
          },
          {
            name: 'When you raise a glass with a friend',
            text: 'The beer it is about, until you change your mind, your friend removes the beer or one of you deletes their account.',
          },
          {
            name: 'The beers you send',
            text: 'To which friend, when, with which word and the day they try it, until your account or theirs is deleted.',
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
            name: 'The profiles you report',
            text: 'What you report, so that the admin can decide. The member you report never learns that it was you. The report stays, without your name, after the account is deleted.',
          },
          {
            name: 'What others report on your profile',
            text: 'When someone reports your photo, your username or your description, we keep them until the admin decides, even if you change them. They are erased the following night, or with your account.',
          },
          {
            name: 'The strikes you receive',
            text: 'Only the admin and you see the reason, the beer and the date. A strike stops counting after 6 months, and it is erased a month later, or with your account.',
          },
          {
            name: 'The fingerprint of your email, if your account is deleted during a suspension',
            text: 'We keep it for a year, to refuse a new sign-up with this address. It does not allow anyone to find the address.',
          },
          {
            name: 'The feedback you send',
            text: 'Your message and your username, which only the admin reads, until you delete your account.',
          },
          {
            name: 'The notification address of your phone',
            text: 'If you turn on notifications, until you turn them off, disconnect this phone or delete your account.',
          },
          {
            name: 'Your sessions and the codes we sent',
            text: 'For security. For each signed-in device, we keep its type, its browser, the day it signed in and the day of its last visit, until you disconnect it. Otherwise, this is erased the night after 180 days. You can see them in the settings. The codes and the date of the alerts about a new device are erased within two days. With Google, your address is encrypted while you sign in, then erased the following night at the latest.',
          },
        ],
      },
      {
        title: 'What other members see',
        paragraphs: [
          'Your username, your badge, your photo, your description, your favorites, your collection and your ratings. Never your email address.',
          'When you raise a glass with a friend, they and the people who follow them see your username under their beer.',
          'When you try a beer that a friend sent you, they are told.',
          'The taste that you note counts in the average of the beer, without your name. It only shows from three members.',
          'Without an account, the link to your profile only shows your username, your badge and how many beers and formats you have.',
          'Your ratings, your hearts and your tastes also count, without your name, in the totals of each beer, visible even without an account.',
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
        title: 'The estimate of your blood alcohol level',
        paragraphs: [
          'Your weight and the beers that you add to it stay on your phone. Décaps’ does not receive them. After two days, a beer goes away when you open the app again, and everything goes away when you sign out or delete your account.',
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
            text: 'Your email address, and the code or the alert about a new device that we send you, kept for 30 days in the United States.',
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
            name: 'Apple, Google, Mozilla or Microsoft, if you turn on notifications',
            text: 'The maker of your phone or your browser carries the notification, encrypted: they know that there is one, but cannot read it.',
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
  game: {
    capCount: (count) => countOf(count, 'cap', 'caps'),
    lives: (lives) =>
      lives === 0 ? 'You have no life left' : `You have ${countOf(lives, 'life', 'lives')} left`,
    board: 'Caps fall onto your pile',
    ready: 'Stack them all!',
    spared: 'Phew',
    networkBack: 'The network is back',
    over: 'It all falls down',
    newRecord: 'New record!',
    result: (count) => `${countOf(count, 'cap', 'caps')} in your pile.`,
    record: (record) => `Your record: ${countOf(record, 'cap', 'caps')}.`,
    again: 'Play again',
    stop: 'Stop playing',
  },
  simulations: {
    title: 'Test a case',
    place: 'Screen',
    places: {
      account: 'Account',
      scan: 'Scan',
      collection: 'Collection',
      activity: 'Activity',
      friends: 'Friends',
      profile: 'Profile',
      tools: 'Tools',
      arrival: 'Arrival',
      app: 'App',
      admin: 'Admin',
    },
    cases: {
      account: {
        firstStrike: 'First strike',
        secondStrike: 'Second strike',
        suspended: 'Suspended account',
        tenDevices: 'Ten signed-in devices',
        onlyDevice: 'A single signed-in device',
        stuckDevice: 'Device that cannot be disconnected',
      },
      scan: {
        newBeer: 'New beer',
        newFormat: 'New format',
        alreadyOwned: 'Beer already in the collection',
        formatNeeded: 'Format to choose',
        limitReached: 'Limit of additions reached',
        pack: 'Code of a pack',
        unknownCode: 'Unknown beer',
        firstAddition: 'First addition to the catalog',
        firstBeer: 'Very first beer',
        discovery: 'Beer that nobody had',
        addedWithoutPhoto: 'New beer, without a photo',
        levelGained: 'Level gained',
        tierGained: 'New cap',
        sentByFriend: 'Beer sent by a friend',
        longName: 'Very long name',
        atFriends: 'Many friends have it',
        manyFormats: 'New format, four already there',
        offlineAddition: 'Addition without network',
        failedAddition: 'Addition that fails',
        limitOnNewCode: 'Limit of additions, unknown code',
        additionsBlocked: 'Additions blocked',
        offline: 'Offline',
        serverDown: 'Server down',
        tooManyCalls: 'Too many actions at once',
        cameraDenied: 'Camera refused',
        cameraMissing: 'No camera',
      },
      collection: {
        empty: 'Empty collection',
        huge: 'Very large collection',
        loading: 'Loading',
        failure: 'Server down',
        cheers: 'Friends raised a glass',
        popular: 'Many friends have it',
        sentByMany: 'Sent by many friends',
        overflowing: 'Foam that overflows',
        unowned: 'Beer of a friend',
        photoMissing: 'Beer without a photo',
        suggestChange: 'Change to suggest',
        beerRemoved: 'Beer removed from the catalog',
        styleWithoutBeer: 'Style without a beer',
        styleFull: 'Style with many beers',
        styleFailure: 'Style, collection down',
      },
      activity: {
        empty: 'No activity',
        loading: 'Loading',
        beersReceived: 'Beers received',
        beerTasted: 'A friend tasted your beer',
        cheers: 'Friends raised a glass',
      },
      friends: {
        alone: 'No friends',
        podium: 'Three on the leaderboard',
        crowd: 'Many friends',
        memberMissing: 'Member not found',
        newMember: 'Profile without a beer',
        greatCollector: 'Profile with over a thousand beers',
        nothingInCommon: 'Nothing in common',
        fewCommonRatings: 'Few ratings in common',
        commonBeersFailure: 'Beers in common failing',
      },
      profile: {
        empty: 'Empty profile',
        noTier: 'No cap',
        copper: 'Copper cap',
        silver: 'Silver cap',
        gold: 'Gold cap',
        ruby: 'Ruby cap',
        emerald: 'Emerald cap',
        brewer: 'Brewer cap',
        additions: 'Sent beers to check',
      },
      arrival: {
        newMember: 'New member',
        withoutInvitation: 'Without an invitation',
        membersOnly: 'Code for members only',
        wrongCode: 'Wrong code',
        expiredCode: 'Expired code',
        excludedAddress: 'Excluded address',
        tooManyCodes: 'Too many codes requested',
        noMoreCodes: 'No more codes available',
        emailNotSent: 'Email not sent',
        usernameTaken: 'Username taken',
        googleRefused: 'Google: refused',
        googleNotInvited: 'Google: not invited',
        googleAddressExcluded: 'Google: excluded address',
        googleUnmanagedAddress: 'Google: unmanaged address',
        profileLink: 'Link to a profile',
        beerLink: 'Link to a beer',
      },
      tools: {
        withoutWeight: 'Level without a weight',
        oneBeer: 'Level after one beer',
        evening: 'Level after an evening',
        dangerous: 'Dangerous level',
        fullLog: 'Twenty beers drunk',
        priceWithoutCollection: 'Price without a collection',
        priceWithHugeCollection: 'Price, 180 beers to choose from',
      },
      app: {
        offline: 'Offline',
        serverDown: 'Server down',
        tooManyCalls: 'Too many actions at once',
        slow: 'Slow opening',
        crash: 'The app crashes',
        notFound: 'Page not found',
        game: 'Cap game',
      },
      admin: {
        everythingToCheck: 'A bit of everything to do',
        nothingToCheck: 'Nothing to do',
        severalChanges: 'Several changes at once',
        blockedMember: 'Blocked member',
        suspendedMember: 'Suspended member',
      },
    },
  },
}
