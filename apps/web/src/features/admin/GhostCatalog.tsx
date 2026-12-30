import { GhostSearch } from '@/features/friends/SearchedList'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import type { GhostAdminRowProps } from './GhostAdminRow'
import { GhostAdminRows } from './GhostAdminRows'

const LONG_LIST = 60

type GhostCatalogProps = Pick<GhostAdminRowProps, 'picture'> & {
  readonly isCounted?: boolean
}

export function GhostCatalog({ picture, isCounted = false }: GhostCatalogProps) {
  return (
    <Ghosts>
      <GhostSearch count={LONG_LIST} />
      <GhostAdminRows picture={picture} heading={isCounted && <GhostLine length="short" />} />
    </Ghosts>
  )
}
