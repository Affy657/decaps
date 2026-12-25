import { useEffect, useRef, useState } from 'react'
import { NavigationType, useNavigationType, useSearchParams } from 'react-router'
import { keep, readKept } from '@/shared/storage'
import type { FilterChange } from './collectionFilters'
import { parseView, serializeView, type Arrangement, type CollectionView } from './collectionView'

const REMEMBERED_VIEW = 'collection-view'

const rememberedView = (): CollectionView =>
  parseView(new URLSearchParams(readKept(REMEMBERED_VIEW) ?? ''))

const rememberView = (view: CollectionView) =>
  keep(REMEMBERED_VIEW, serializeView({ ...view, filters: [], search: null }).toString())

export function useCollectionView() {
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

  const currentView = () => parseView(latestParams.current, rememberedView())

  const show = (view: CollectionView) => {
    latestParams.current = serializeView(view)
    setParams(latestParams.current, { replace: true })
  }

  const changeView = (change: Partial<Arrangement>) => {
    const view = { ...currentView(), ...change }
    rememberView(view)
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
    view: { ...parseView(params, rememberedView()), search },
    changeView,
    changeFilters,
    changeSearch,
    clear,
  }
}
