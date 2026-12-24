import { COLLECTION_FILTERS, type CollectionFilter } from './collectionFilters'
import { COLLECTION_ORDERS, type CollectionOrder } from './collectionOrder'

export const COLLECTION_LAYOUTS = ['cards', 'list'] as const
export type CollectionLayout = (typeof COLLECTION_LAYOUTS)[number]

export type CollectionView = {
  readonly layout: CollectionLayout
  readonly order: CollectionOrder
  readonly filters: readonly CollectionFilter[]
}

export const DEFAULT_VIEW: CollectionView = { layout: 'cards', order: 'newest', filters: [] }

const FILTER_SEPARATOR = ','

function known<Value extends string>(values: readonly Value[], text: string | null) {
  return values.find((value) => value === text)
}

export function parseView(params: URLSearchParams, fallback = DEFAULT_VIEW): CollectionView {
  const filters = (params.get('filters') ?? '').split(FILTER_SEPARATOR)
  return {
    layout: known(COLLECTION_LAYOUTS, params.get('layout')) ?? fallback.layout,
    order: known(COLLECTION_ORDERS, params.get('order')) ?? fallback.order,
    filters: filters.flatMap((filter) => known(COLLECTION_FILTERS, filter) ?? []),
  }
}

export function serializeView({ layout, order, filters }: CollectionView): URLSearchParams {
  const params = new URLSearchParams()
  if (layout !== DEFAULT_VIEW.layout) params.set('layout', layout)
  if (order !== DEFAULT_VIEW.order) params.set('order', order)
  if (filters.length > 0) params.set('filters', filters.join(FILTER_SEPARATOR))
  return params
}
