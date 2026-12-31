import { clsx } from 'clsx'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import surfaceStyles from '@/styles/surface.module.css'
import { GhostFigures } from './GhostFigures'
import { GhostShelf } from './GhostShelf'
import styles from './LoadingProfile.module.css'
import level from './MyLevel.module.css'

export function LoadingLevel() {
  const { profile } = useTexts()
  return (
    <Ghosts text={profile.loading}>
      <div className={clsx(surfaceStyles.raised, level.level, styles.level)} data-surface="light">
        <span className={level.number}>
          <GhostLine length="short" />
        </span>
        <span className={styles.bar}>
          <GhostButton />
        </span>
      </div>
    </Ghosts>
  )
}

export function LoadingFigures() {
  return (
    <div aria-hidden="true">
      <GhostFigures />
    </div>
  )
}

export function LoadingProfile() {
  const { profile } = useTexts()
  return (
    <>
      <div className={styles.favorites} aria-hidden="true">
        <GhostShelf title={profile.favorites} />
      </div>
      <div className={styles.piles} aria-hidden="true">
        {BEER_COLORS.map((color) => (
          <PileOfCaps key={color} ghost color={color} capCount={2} />
        ))}
      </div>
    </>
  )
}
