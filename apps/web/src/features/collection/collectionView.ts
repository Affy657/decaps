import { memberCollectionPath, PATHS } from '@/shared/paths'
import { COLLECTION_FILTERS, type CollectionFilter } from './collectionFilters'
import { COLLECTION_ORDERS, type CollectionOrder } from './collectionOrder'

export const COLLECTION_LAYOUTS = ['cards', 'list'] as const
export type CollectionLayout = (typeof COLLECTION_LAYOUTS)[number]

export type Arrangement = {
  readonly layout: CollectionLayout
  readonly order: CollectionOrder
}

export type CollectionView = Arrangement & {
  readonly filters: readonly CollectionFilter[]
  readonly search: string | null
}

export const DEFAULT_VIEW: CollectionView = {
  layout: 'cards',
  order: 'newest',
  filters: [],
  search: null,
}

const FILTER_SEPARATOR = ','

function known<Value extends string>(values: readonly Value[], text: string | null) {
  return values.find((value) => value === text)
}

export function parseView(
  params: URLSearchParams,
  fallback = DEFAULT_VIEW,
  orders: readonly CollectionOrder[] = COLLECTION_ORDERS,
): CollectionView {
  const filters = (params.get('filters') ?? '').split(FILTER_SEPARATOR)
  return {
    layout: known(COLLECTION_LAYOUTS, params.get('layout')) ?? fallback.layout,
    order: known(orders, params.get('order')) ?? fallback.order,
    filters: filters.flatMap((filter) => known(COLLECTION_FILTERS, filter) ?? []),
    search: params.get('search'),
  }
}

export function serializeView({ layout, order, filters, search }: CollectionView): URLSearchParams {
  const params = new URLSearchParams({ layout, order })
  if (filters.length > 0) params.set('filters', filters.join(FILTER_SEPARATOR))
  if (search !== null) params.set('search', search)
  return params
}

const filteredPath = (collection: string, filter: CollectionFilter) =>
  `${collection}?${new URLSearchParams({ filters: filter }).toString()}`

export const filteredCollectionPath = (filter: CollectionFilter) =>
  filteredPath(PATHS.collection, filter)

export const filteredMemberCollectionPath = (username: string, filter: CollectionFilter) =>
  filteredPath(memberCollectionPath(username), filter)
