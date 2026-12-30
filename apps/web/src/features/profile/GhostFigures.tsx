import { clsx } from 'clsx'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import { FiguresCard } from './FiguresCard'
import figure from './FigureTile.module.css'
import styles from './GhostFigures.module.css'

const FIGURES = 4

export function GhostFigures() {
  return (
    <FiguresCard>
      {placesOf(FIGURES).map((place) => (
        <li key={place}>
          <span className={figure.figure}>
            <span className={clsx(figure.picture, styles.cap)}>
              <GhostBadge />
            </span>
            <span className={clsx(figure.value, styles.value)}>
              <GhostLine length="full" />
            </span>
            <span className={styles.noun}>
              <GhostLine length="full" />
            </span>
          </span>
        </li>
      ))}
    </FiguresCard>
  )
}
