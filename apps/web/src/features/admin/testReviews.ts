import type {
  AdditionToCheck,
  CatalogEntry,
  MemberAddition,
  MemberAdditions,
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
    member: 'Lucas',
    addedAt: new Date().toISOString(),
    photo: '/api/admin/additions/addition-1/photo',
    ...facts,
  }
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
