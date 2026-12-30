import type { Collection } from '@/features/collection/collectedBeer'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './RisingLevel.module.css'

const ZOE = { username: 'Zoé', badgeColor: 'amber', tier: 'copper', photo: null } as const
const LEVEL = 3
const REMAINING = 20
const PROGRESS = 0.5
const GAINS = ['newBeer', 'newFormat'] as const

export type RisingLevelProps = {
  readonly gains: Collection['experienceGains'] | undefined
}

export function RisingLevel({ gains }: RisingLevelProps) {
  const { newBeer, myLevel } = useTexts()
  const level = newBeer.level(LEVEL)
  return (
    <div className={styles.scene}>
      <span className={styles.badge}>
        <MemberBadge member={ZOE} />
      </span>
      <Card className={styles.card}>
        <span className={styles.line}>
          <strong className={styles.level}>{level}</strong>
          <span>{newBeer.remaining(REMAINING)}</span>
        </span>
        <ProgressBar ratio={PROGRESS} ariaLabel={level} />
        {gains !== undefined &&
          GAINS.map((gain) => (
            <span key={gain} className={styles.gain}>
              <span>{myLevel[gain]}</span>
              <strong className={styles.earned}>{newBeer.earned(gains[gain])}</strong>
            </span>
          ))}
      </Card>
    </div>
  )
}
