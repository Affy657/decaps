import type { Assistant, CatalogFact, CatalogRepair } from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'
import { LONG_NAME } from './sampleBeers'

const FACT: CatalogFact = {
  id: 'city',
  beerId: null,
  breweryId: 'postiche',
  entryName: 'Brasserie Postiche',
  field: 'city',
  value: 'Faussebourg',
  story: null,
  source: 'https://www.brasserie-postiche.example/histoire',
  filledAt: daysFromNow(0),
  isUndone: false,
}

const FACTS: readonly CatalogFact[] = [
  FACT,
  { ...FACT, id: 'brewery', field: 'name', value: 'Brasserie Postiche' },
  {
    ...FACT,
    id: 'beer',
    beerId: 'bobard-ambree',
    breweryId: null,
    entryName: 'Bobard Ambrée',
    field: 'name',
    value: 'Bobard Ambrée',
  },
  {
    ...FACT,
    id: 'removed',
    beerId: 'canular-cerise',
    breweryId: null,
    entryName: 'Canular Cerise',
    field: 'brewery',
    value: null,
    isUndone: true,
  },
  {
    ...FACT,
    id: 'strength',
    beerId: 'canular-cerise',
    breweryId: null,
    entryName: 'Canular Cerise',
    field: 'alcoholByVolume',
    value: '5.5',
    filledAt: daysFromNow(-1),
  },
  {
    ...FACT,
    id: 'story',
    beerId: 'long-name',
    breweryId: null,
    entryName: LONG_NAME,
    field: 'story',
    value: '',
    story: {
      french: 'Une bière inventée pour les tests, que personne n’a jamais brassée.',
      english: 'A beer made up for the tests, that nobody ever brewed.',
    },
    filledAt: daysFromNow(-9),
  },
]

const REPAIR: CatalogRepair = {
  id: 'merged',
  kind: 'beersMerged',
  beerId: 'bobard-ambree',
  beerName: 'Bobard Ambrée',
  codes: ['02000000000046', '02000000000053'],
  before: LONG_NAME,
  repairedAt: daysFromNow(0),
}

const REPAIRS: readonly CatalogRepair[] = [
  REPAIR,
  {
    ...REPAIR,
    id: 'replaced',
    kind: 'codeReplaced',
    beerId: 'canular-cerise',
    beerName: 'Canular Cerise',
    codes: ['02000000000015'],
    before: '02000000000022',
  },
  {
    ...REPAIR,
    id: 'moved',
    kind: 'codeMoved',
    beerId: null,
    beerName: LONG_NAME,
    codes: ['02000000000039'],
    before: 'Canular Cerise',
    repairedAt: daysFromNow(-1),
  },
  {
    ...REPAIR,
    id: 'approved',
    kind: 'additionApproved',
    beerId: 'canular-cerise',
    beerName: 'Canular Cerise',
    codes: ['02000000000015'],
    before: 'Canular Cerise',
    repairedAt: daysFromNow(-1),
  },
  {
    ...REPAIR,
    id: 'renamed',
    kind: 'additionApproved',
    codes: ['02000000000053'],
    before: 'Bobar ambré',
    repairedAt: daysFromNow(-1),
  },
  {
    ...REPAIR,
    id: 'extra',
    kind: 'extraCorrected',
    beerId: null,
    beerName: 'Turbo Mouette Citron',
    codes: ['02000000000060'],
    before: 'Turbo Mouete Citron',
    repairedAt: daysFromNow(-1),
  },
]

export const NEW_ASSISTANT: Assistant = {
  address: 'https://decaps.example/api/mcp',
  access: null,
  repairCount: 0,
  repairs: [],
  factCount: 0,
  facts: [],
}

export const CONNECTED_ASSISTANT: Assistant = {
  ...NEW_ASSISTANT,
  access: {
    approvedAt: daysFromNow(-9),
    expiresAt: daysFromNow(21),
    lastUsedAt: daysFromNow(0),
  },
  repairCount: REPAIRS.length,
  repairs: [...REPAIRS],
  factCount: FACTS.length,
  facts: [...FACTS],
}

export const CLOSED_ASSISTANT: Assistant = { ...CONNECTED_ASSISTANT, access: null }

export const UNDONE_FACT: Assistant = {
  ...CONNECTED_ASSISTANT,
  facts: [{ ...FACT, isUndone: true }, ...FACTS.slice(1)],
}
