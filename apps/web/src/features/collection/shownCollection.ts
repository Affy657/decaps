import { useLocation } from 'react-router'

export type ShownCollection = { readonly collection: string }

const isShownCollection = (state: unknown): state is ShownCollection =>
  typeof state === 'object' && state !== null && 'collection' in state

export function useShownCollection(): ShownCollection {
  return { collection: useLocation().search }
}

export function useCollectionBehind(): string {
  const { state } = useLocation()
  return isShownCollection(state) ? state.collection : ''
}
