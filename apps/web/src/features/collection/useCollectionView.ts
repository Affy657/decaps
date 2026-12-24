import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { FilterChange } from './collectionFilters'
import { parseView, serializeView, type CollectionView } from './collectionView'

const REMEMBERED_VIEW = 'collection-view'

function rememberedView(): CollectionView {
  return parseView(new URLSearchParams(localStorage.getItem(REMEMBERED_VIEW) ?? ''))
}

function rememberView(view: CollectionView) {
  localStorage.setItem(REMEMBERED_VIEW, serializeView({ ...view, filters: [] }).toString())
}

export function useCollectionView() {
  const [params, setParams] = useSearchParams()
  const latestParams = useRef(params)

  useEffect(() => {
    latestParams.current = params
  }, [params])

  const changeView = (change: Partial<CollectionView>) => {
    const view = { ...parseView(latestParams.current, rememberedView()), ...change }
    rememberView(view)
    latestParams.current = serializeView(view)
    setParams(latestParams.current, { replace: true })
  }

  const changeFilters = (change: FilterChange) =>
    changeView({ filters: change(parseView(latestParams.current).filters) })

  return { view: parseView(params, rememberedView()), changeView, changeFilters }
}
