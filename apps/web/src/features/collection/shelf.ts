import type { Texts } from '@/shared/i18n/texts'
import { COLLECTION_ORDERS, type CollectionOrder } from './collectionOrder'

export type Shelf = {
  readonly memory: string
  readonly orders: readonly CollectionOrder[]
  readonly isFilterable: boolean
  readonly wordsOf: (texts: Texts) => { readonly search: string; readonly noMatch: string }
}

export const BEER_SHELF: Shelf = {
  memory: 'collection-view',
  orders: COLLECTION_ORDERS,
  isFilterable: true,
  wordsOf: ({ collection }) => ({ search: collection.search, noMatch: collection.noMatchTitle }),
}
