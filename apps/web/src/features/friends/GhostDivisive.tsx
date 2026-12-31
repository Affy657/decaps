import { clsx } from 'clsx'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { useTexts } from '@/shared/i18n/useTexts'
import textStyles from '@/styles/text.module.css'
import styles from './MostDivisive.module.css'

export function GhostDivisive() {
  const { comparison } = useTexts()
  return (
    <>
      <p className={styles.question}>{comparison.mostDivisive}</p>
      <div className={styles.divisive}>
        <span className={styles.mine}>
          <GhostBadge />
        </span>
        <CrimpedFrame shape="portrait" look="filling" />
        <span className={styles.theirs}>
          <GhostBadge />
        </span>
        <span className={clsx(textStyles.clamped, styles.name)}>
          <GhostLine length="full" />
        </span>
      </div>
    </>
  )
}
