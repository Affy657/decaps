import type {
  AdditionToCheck,
  CatalogBeer,
  CatalogEntry,
  ChangeToCheck,
  ClaimToCheck,
  MemberAddition,
  MemberAdditions,
  Reviews,
} from '@/shared/api/client'

type AddedBeer = AdditionToCheck['beer']
type CatalogCode = CatalogBeer['codes'][number]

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
    member: 'Lucas',
    addedAt: new Date().toISOString(),
    photo: '/api/admin/additions/addition-1/photo',
    ...facts,
  }
}

export function claimWith(facts: Partial<ClaimToCheck> = {}): ClaimToCheck {
  return {
    id: 'claim-1',
    gtin: '02000000000909',
    disputed: { id: 'canular-cerise', name: 'Canular Cerise', color: 'red' },
    right: { id: 'canular-brune', name: 'Canular Brune', color: 'brown' },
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
    field: 'color',
    value: 'red',
    member: 'Lucas',
    requestedAt: new Date().toISOString(),
    ...facts,
  }
}

export function reviewsWith(facts: Partial<Reviews> = {}): Reviews {
  return { additions: [], claims: [], changeRequests: [], reports: [], ...facts }
}

export function entryWith(facts: Partial<CatalogEntry> = {}): CatalogEntry {
  return {
    id: 'la-factice-ambree',
    name: 'La Factice Ambrée',
    color: 'amber',
    memberCount: 9,
    codeCount: 2,
    toCheck: false,
    ...facts,
  }
}

export function codeWith(facts: Partial<CatalogCode> = {}): CatalogCode {
  return {
    gtin: '02000000000909',
    isPack: false,
    format: 'bottle33',
    volumeCentiliters: 33,
    ...facts,
  }
}

export function catalogBeerWith(codes: CatalogCode[]): CatalogBeer {
  return {
    id: 'canular-cerise',
    name: 'Canular Cerise',
    brand: null,
    variant: null,
    style: null,
    color: 'red',
    alcoholByVolume: null,
    catalogPhoto: null,
    memberCount: 9,
    toCheck: false,
    codes,
  }
}

export function memberAdditionWith(facts: Partial<MemberAddition> = {}): MemberAddition {
  return {
    id: 'addition-1',
    photo: null,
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
    addedCount: 6,
    rejectedCount: 1,
    latest: [memberAdditionWith()],
    ...facts,
  }
}
