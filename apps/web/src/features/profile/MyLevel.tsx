import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { fittingOnOneLine } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { LEVEL_KEY } from '@/shared/paths'
import { LevelDetails, type LevelDetailsProps } from './LevelDetails'
import styles from './MyLevel.module.css'
import { nextTierOf } from './tiers'

export function MyLevel(props: LevelDetailsProps) {
  const { common, myLevel, newBeer, tiers } = useTexts()
  const [address, setAddress] = useSearchParams()
  const [open, setOpen] = useState(address.has(LEVEL_KEY))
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
  const close = () => {
    setOpen(false)
    if (address.has(LEVEL_KEY)) setAddress({}, { replace: true, preventScrollReset: true })
  }
  return (
    <>
      <button
        type="button"
        className={styles.level}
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
      <Sheet open={open} title={words} closeLabel={common.close} onClose={close}>
        <LevelDetails {...props} />
      </Sheet>
    </>
  )
}
