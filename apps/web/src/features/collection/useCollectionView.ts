import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { FilterChange } from './collectionFilters'
import { parseView, serializeView, type CollectionView } from './collectionView'

export function useCollectionView() {
  const [params, setParams] = useSearchParams()
  const latestParams = useRef(params)

  useEffect(() => {
    latestParams.current = params
  }, [params])

  const changeView = (change: Partial<CollectionView>) => {
    latestParams.current = serializeView({ ...parseView(latestParams.current), ...change })
    setParams(latestParams.current, { replace: true })
  }

  const changeFilters = (change: FilterChange) =>
    changeView({ filters: change(parseView(latestParams.current).filters) })

  return { view: parseView(params), changeView, changeFilters }
}
