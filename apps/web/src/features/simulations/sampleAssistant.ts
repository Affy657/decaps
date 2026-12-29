import type { Assistant, CatalogFact } from '@/shared/api/client'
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

export const NEW_ASSISTANT: Assistant = {
  address: 'https://decaps.example/api/mcp',
  access: null,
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
  factCount: FACTS.length,
  facts: [...FACTS],
}

export const CLOSED_ASSISTANT: Assistant = { ...CONNECTED_ASSISTANT, access: null }

export const UNDONE_FACT: Assistant = {
  ...CONNECTED_ASSISTANT,
  facts: [{ ...FACT, isUndone: true }, ...FACTS.slice(1)],
}
