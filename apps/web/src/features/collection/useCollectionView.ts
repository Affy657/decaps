import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { FilterChange } from './collectionFilters'
import {
  DEFAULT_VIEW,
  parseView,
  serializeView,
  type Arrangement,
  type CollectionView,
} from './collectionView'

const REMEMBERED_VIEW = 'collection-view'

function rememberedView(): CollectionView {
  try {
    return parseView(new URLSearchParams(localStorage.getItem(REMEMBERED_VIEW) ?? ''))
  } catch {
    return DEFAULT_VIEW
  }
}

function rememberView(view: CollectionView) {
  try {
    localStorage.setItem(REMEMBERED_VIEW, serializeView({ ...view, filters: [] }).toString())
  } catch {
    return
  }
}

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
