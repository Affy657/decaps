import type { Shelf } from '@/features/collection/shelf'

export const EXTRA_SHELF: Shelf = {
  memory: 'extras-view',
  orders: ['newest', 'oldest', 'bestRated', 'name'],
  isFilterable: false,
  wordsOf: ({ extras }) => ({ search: extras.search, noMatch: extras.noMatch }),
}
