import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { keep, readKept } from '@/shared/storage'
import type { FilterChange } from './collectionFilters'
import { parseView, serializeView, type Arrangement, type CollectionView } from './collectionView'

const REMEMBERED_VIEW = 'collection-view'

const rememberedView = (): CollectionView =>
  parseView(new URLSearchParams(readKept(REMEMBERED_VIEW) ?? ''))

const rememberView = (view: CollectionView) =>
  keep(REMEMBERED_VIEW, serializeView({ ...view, filters: [] }).toString())

export function useCollectionView() {
  const [params, setParams] = useSearchParams()
  const latestParams = useRef(params)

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

  return { view: parseView(params, rememberedView()), changeView, changeFilters }
}
