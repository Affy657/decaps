import { useLocation } from 'react-router'
import { PATHS } from '@/shared/paths'

export type ShownCollection = { readonly collection: string }

const isShownCollection = (state: unknown): state is ShownCollection =>
  typeof state === 'object' && state !== null && 'collection' in state

export function useShownCollection(): ShownCollection | null {
  const { pathname, search } = useLocation()
  return pathname === PATHS.collection ? { collection: search } : null
}

export function useCollectionBehind(): string {
  const { state } = useLocation()
  return isShownCollection(state) ? state.collection : ''
}
