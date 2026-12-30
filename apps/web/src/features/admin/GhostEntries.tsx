import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import type { GhostAdminRowProps } from './GhostAdminRow'
import { GhostAdminRows } from './GhostAdminRows'

export function GhostEntries({ picture }: Pick<GhostAdminRowProps, 'picture'>) {
  return (
    <Ghosts>
      <GhostAdminRows picture={picture} />
    </Ghosts>
  )
}
