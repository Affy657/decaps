import type { ReactNode } from 'react'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { GhostFields } from './GhostFields'
import { SideBySide } from './SideBySide'

const USUAL_FIELDS = <GhostFields count={4} />

type GhostSheetProps = {
  readonly facts?: ReactNode
  readonly children?: ReactNode
}

export function GhostSheet({ facts, children = USUAL_FIELDS }: GhostSheetProps) {
  const sheet = <FoamPanel>{children}</FoamPanel>
  return (
    <Ghosts fillsScreen>
      {facts === undefined ? sheet : <SideBySide facts={facts}>{sheet}</SideBySide>}
    </Ghosts>
  )
}
