import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { CollectionHeader, type CollectionHeaderProps } from './CollectionHeader'
import { GhostToolbar } from './GhostToolbar'
import { BEER_SHELF, type Shelf } from './shelf'

export type LoadingHeaderProps = Omit<CollectionHeaderProps, 'children' | 'tools'> & {
  readonly shelf?: Shelf
}

export function LoadingHeader({ shelf = BEER_SHELF, ...header }: LoadingHeaderProps) {
  return (
    <CollectionHeader {...header} tools={<GhostButton shape="round" />}>
      <GhostToolbar isFilterable={shelf.isFilterable} />
    </CollectionHeader>
  )
}
