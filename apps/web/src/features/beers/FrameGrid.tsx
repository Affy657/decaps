import { BottleWine } from 'lucide-react'
import type { ReactNode } from 'react'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import styles from './FrameGrid.module.css'

const placesOf = (count: number) => Array.from({ length: count }, (_, place) => place)

type FrameGridProps = {
  readonly children: ReactNode
}

function FrameGrid({ children }: FrameGridProps) {
  return (
    <div className={styles.frames} aria-hidden="true">
      {children}
    </div>
  )
}

type GhostFramesProps = {
  readonly count: number
  readonly children?: ReactNode
}

export function GhostFrames({ count, children }: GhostFramesProps) {
  return (
    <FrameGrid>
      {children}
      {placesOf(count).map((place) => (
        <CrimpedFrame key={place} shape="portrait" look="ghost">
          <BottleWine className={styles.bottle} />
        </CrimpedFrame>
      ))}
    </FrameGrid>
  )
}

export function FillingFrames({ count }: { readonly count: number }) {
  return (
    <FrameGrid>
      {placesOf(count).map((place) => (
        <div
          key={place}
          style={{
            '--pour-delay': `${-0.7 * place}s`,
            '--pour-level': `${30 + ((place * 17) % 45)}%`,
          }}
        >
          <CrimpedFrame shape="portrait" look="filling" />
          <span className={styles.name} />
        </div>
      ))}
    </FrameGrid>
  )
}
