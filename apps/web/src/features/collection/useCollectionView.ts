import { useEffect, useRef, useState } from 'react'
import { NavigationType, useNavigationType, useSearchParams } from 'react-router'
import { keep, readKept } from '@/shared/storage'
import type { FilterChange } from './collectionFilters'
import { parseView, serializeView, type Arrangement, type CollectionView } from './collectionView'
import { BEER_SHELF, type Shelf } from './shelf'

const rememberedView = ({ memory, orders }: Shelf): CollectionView =>
  parseView(new URLSearchParams(readKept(memory) ?? ''), undefined, orders)

const rememberView = ({ memory }: Shelf, view: CollectionView) =>
  keep(memory, serializeView({ ...view, filters: [], search: null }).toString())

export function useCollectionView(shelf = BEER_SHELF) {
  const [params, setParams] = useSearchParams()
  const isReturn = useNavigationType() === NavigationType.Pop
  const latestParams = useRef(params)
  const { search: addressedSearch } = parseView(params)
  const [search, setSearch] = useState(addressedSearch)
  const [lastAddressedSearch, setLastAddressedSearch] = useState(addressedSearch)

  if (addressedSearch !== lastAddressedSearch) {
    setLastAddressedSearch(addressedSearch)
    if (addressedSearch === null || isReturn) setSearch(addressedSearch)
  }

  useEffect(() => {
    latestParams.current = params
  }, [params])

  const viewIn = (address: URLSearchParams) => {
    const view = parseView(address, rememberedView(shelf), shelf.orders)
    return shelf.isFilterable ? view : { ...view, filters: [] }
  }

  const currentView = () => viewIn(latestParams.current)

  const show = (view: CollectionView) => {
    latestParams.current = serializeView(view)
    setParams(latestParams.current, { replace: true })
  }

  const changeView = (change: Partial<Arrangement>) => {
    const view = { ...currentView(), ...change }
    rememberView(shelf, view)
    show(view)
  }

  const changeFilters = (change: FilterChange) => {
    const view = currentView()
    show({ ...view, filters: change(view.filters) })
  }

  const changeSearch = (text: string | null) => {
    setSearch(text)
    show({ ...currentView(), search: text })
  }

  const clear = () => {
    setSearch(null)
    show({ ...currentView(), filters: [], search: null })
  }

  return {
    view: { ...viewIn(params), search },
    changeView,
    changeFilters,
    changeSearch,
    clear,
  }
}
