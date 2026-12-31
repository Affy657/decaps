import { ownedExtra } from '@/features/extras/testExtras'
import type {
  AdditionToCheck,
  Assistant,
  BeerToComplete,
  BreweryEntry,
  BreweryToComplete,
  CatalogEntry,
  CatalogFact,
  CatalogGaps,
  CatalogRepair,
  ChangeToCheck,
  ClaimToCheck,
  ExtraToCheck,
  FeedbackToCheck,
  MemberAddition,
  MemberAdditions,
  ReportToCheck,
  Reviews,
  SecondCheck,
  WholeEntry,
  Usage,
  WeekOfUse,
} from '@/shared/api/client'

type AddedBeer = AdditionToCheck['beer']

export function addedBeerWith(facts: Partial<AddedBeer> = {}): AddedBeer {
  return {
    id: 'canular-cerise',
    name: 'Canular Cerise',
    brand: null,
    variant: null,
    style: null,
    color: null,
    alcoholByVolume: null,
    format: 'bottle33',
    volumeCentiliters: 33,
    catalogPhoto: null,
    ...facts,
  }
}

export function additionWith(facts: Partial<AdditionToCheck> = {}): AdditionToCheck {
  return {
    id: 'addition-1',
    kind: 'newBeer',
    gtin: '02000000000909',
    beer: addedBeerWith(),
    typedName: null,
    origin: null,
    member: 'Lucas',
    addedAt: new Date().toISOString(),
    photo: '/api/admin/additions/addition-1/photo',
    backPhoto: null,
    lookAlikes: [],
    similarCode: null,
    ...facts,
  }
}

export function extraAdditionWith(facts: Partial<ExtraToCheck> = {}): ExtraToCheck {
  return {
    id: 'extra-addition-1',
    gtin: '02000000000909',
    extra: ownedExtra('Turbo Mouette').extra,
    typedName: null,
    member: 'Lucas',
    addedAt: new Date().toISOString(),
    photo: '/api/admin/extra-additions/extra-addition-1/photo',
    ...facts,
  }
}

export function claimWith(facts: Partial<ClaimToCheck> = {}): ClaimToCheck {
  return {
    id: 'claim-1',
    gtin: '02000000000909',
    disputed: {
      id: 'canular-cerise',
      name: 'Canular Cerise',
      color: 'red',
      alcoholByVolume: null,
      alcoholFree: false,
      catalogPhoto: null,
    },
    right: {
      id: 'canular-brune',
      name: 'Canular Brune',
      color: 'brown',
      alcoholByVolume: null,
      alcoholFree: false,
      catalogPhoto: null,
    },
    name: null,
    member: 'Lucas',
    claimedAt: new Date().toISOString(),
    ...facts,
  }
}

export function changeWith(facts: Partial<ChangeToCheck> = {}): ChangeToCheck {
  return {
    id: 'change-1',
    beer: addedBeerWith({ color: 'blonde', alcoholByVolume: 4.5 }),
    corrections: [{ field: 'color', value: 'red' }],
    member: 'Lucas',
    requestedAt: new Date().toISOString(),
    ...facts,
  }
}

export function reportWith(facts: Partial<ReportToCheck> = {}): ReportToCheck {
  return {
    id: 'report-1',
    subject: 'description',
    username: 'Hugo',
    badgeColor: 'blonde',
    photo: null,
    reportedPhoto: null,
    content: 'Une description à revoir',
    isShown: true,
    reportedAt: new Date().toISOString(),
    ...facts,
  }
}

export function feedbackWith(facts: Partial<FeedbackToCheck> = {}): FeedbackToCheck {
  return {
    id: 'feedback-1',
    kind: 'idea',
    text: 'Trier par marque.',
    username: 'Lucas',
    badgeColor: 'green',
    photo: null,
    sentAt: new Date().toISOString(),
    ...facts,
  }
}

export function reviewsWith(facts: Partial<Reviews> = {}): Reviews {
  return {
    additions: [],
    extras: [],
    claims: [],
    changeRequests: [],
    reports: [],
    feedback: [],
    suspendedMembers: [],
    ...facts,
  }
}

export function beerToCompleteWith(facts: Partial<BeerToComplete> = {}): BeerToComplete {
  return {
    id: 'toc-pils',
    name: 'Toc Pils',
    color: 'blonde',
    catalogPhoto: null,
    memberCount: 3,
    addedAt: null,
    toCheck: false,
    isBlank: false,
    gaps: ['photo', 'story'],
    ...facts,
  }
}

export function breweryToCompleteWith(facts: Partial<BreweryToComplete> = {}): BreweryToComplete {
  return {
    id: 'factice',
    name: 'Brasserie de la Factice',
    country: 'be',
    city: 'Faussebourg',
    beerCount: 4,
    isBlank: false,
    gaps: ['foundedIn', 'story', 'coordinates'],
    ...facts,
  }
}

export function gapsWith(
  facts: Partial<Pick<CatalogGaps, 'beers' | 'toFind' | 'breweries'>> = {},
): CatalogGaps {
  const { beers = [], toFind = [], breweries = [] } = facts
  return {
    beers,
    beerCount: beers.length,
    toFind,
    toFindCount: toFind.length,
    breweries,
    breweryCount: breweries.length,
  }
}

export function entryWith(facts: Partial<CatalogEntry> = {}): CatalogEntry {
  return {
    id: 'la-factice-ambree',
    name: 'La Factice Ambrée',
    color: 'amber',
    alcoholByVolume: 5.5,
    alcoholFree: false,
    catalogPhoto: null,
    memberCount: 9,
    codeCount: 2,
    toCheck: false,
    ...facts,
  }
}

export function wholeEntryWith(facts: Partial<WholeEntry> = {}): WholeEntry {
  return {
    id: 'canular-cerise',
    name: 'Canular Cerise',
    brand: 'Canular',
    variant: 'Cerise',
    style: 'fruit',
    color: 'red',
    alcoholByVolume: 5,
    catalogPhoto: null,
    catalogPhotos: [],
    memberCount: 9,
    toCheck: false,
    info: null,
    codes: [
      { gtin: '02000000000909', isPack: false, format: 'bottle33', volumeCentiliters: 33 },
      { gtin: '02000000000169', isPack: true, format: null, volumeCentiliters: null },
    ],
    ...facts,
  }
}

export function breweryWith(facts: Partial<BreweryEntry> = {}): BreweryEntry {
  return {
    id: 'factice',
    name: 'Brasserie de la Factice',
    country: 'be',
    city: 'Faussebourg',
    foundedIn: 1897,
    coordinates: null,
    story: null,
    logo: null,
    ...facts,
  }
}

export function memberAdditionWith(facts: Partial<MemberAddition> = {}): MemberAddition {
  return {
    id: 'addition-1',
    photo: null,
    beerId: 'canular-cerise',
    beerName: 'Canular Cerise',
    status: 'toCheck',
    addedAt: new Date().toISOString(),
    ...facts,
  }
}

export function memberAdditionsWith(facts: Partial<MemberAdditions> = {}): MemberAdditions {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    memberSince: '2026-10-12T12:00:00Z',
    blockedAt: null,
    blockedUntil: null,
    deletionAt: null,
    strikes: [],
    nextStrike: 'warning',
    addedCount: 6,
    rejectedCount: 1,
    latest: [memberAdditionWith()],
    ...facts,
  }
}

export function secondCheckWith(facts: Partial<SecondCheck> = {}): SecondCheck {
  return { isSetUp: true, isOpen: true, recoveryCodesLeft: 10, ...facts }
}

export function factWith(facts: Partial<CatalogFact> = {}): CatalogFact {
  return {
    id: 'fact-1',
    beerId: null,
    breweryId: 'factice',
    entryName: 'Brasserie de la Factice',
    field: 'city',
    value: 'Faussebourg',
    story: null,
    source: 'https://www.factice.example/histoire',
    filledAt: new Date().toISOString(),
    isUndone: false,
    ...facts,
  }
}

export function repairWith(facts: Partial<CatalogRepair> = {}): CatalogRepair {
  return {
    id: 'repair-1',
    kind: 'beersMerged',
    beerId: 'bobard',
    beerName: 'Bobard Ambrée',
    codes: [],
    before: 'Bobard ambre',
    repairedAt: new Date().toISOString(),
    ...facts,
  }
}

export function assistantWith(changed: Partial<Assistant> = {}): Assistant {
  const facts = changed.facts ?? [factWith()]
  return {
    address: 'https://decaps.example/api/mcp',
    access: {
      approvedAt: '2026-12-28T12:00:00Z',
      expiresAt: '2027-01-27T12:00:00Z',
      lastUsedAt: new Date().toISOString(),
    },
    repairCount: changed.repairs?.length ?? 0,
    repairs: [],
    factCount: facts.length,
    facts,
    ...changed,
  }
}

export function weekWith(facts: Partial<WeekOfUse> = {}): WeekOfUse {
  return {
    startsOn: '2026-12-28',
    memberCount: 4,
    scanCount: 30,
    addedBeerCount: 12,
    followCount: 3,
    sentBeerCount: 2,
    ...facts,
  }
}

export function usageWith(facts: Partial<Usage> = {}): Usage {
  return { weeks: [weekWith()], joinedCount: 9, returnedCount: 6, ...facts }
}
