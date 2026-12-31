import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { fittingOnOneLine } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import surfaceStyles from '@/styles/surface.module.css'
import { LevelDetails, type LevelDetailsProps } from './LevelDetails'
import styles from './MyLevel.module.css'
import { nextTierOf } from './tiers'

export function MyLevel(props: LevelDetailsProps) {
  const { common, myLevel, newBeer, tiers } = useTexts()
  const [open, setOpen] = useState(false)
  const { experience, level, levelProgress, remainingExperience } = props.progress
  const words = newBeer.level(level)
  const total = myLevel.experience(experience)
  const remaining = newBeer.remaining(remainingExperience)
  const next = nextTierOf(props.tiers)
  const label = [
    words,
    total,
    remaining,
    ...(next ? [tiers.next(tiers.names[next.tier], next.level)] : []),
  ].join(', ')
  return (
    <>
      <button
        type="button"
        className={clsx(surfaceStyles.raised, styles.level)}
        data-surface="light"
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        <span className={styles.line}>
          <span className={styles.words} style={fittingOnOneLine(words, remaining)}>
            <strong className={styles.number}>
              <RisingNumber name="level" value={level} write={newBeer.level} />
            </strong>
            <span className={styles.remaining}>{remaining}</span>
          </span>
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </span>
        <ProgressBar ratio={levelProgress} ariaLabel={words} />
      </button>
      <Sheet open={open} title={words} closeLabel={common.close} onClose={() => setOpen(false)}>
        <LevelDetails {...props} />
      </Sheet>
    </>
  )
}
