import { clsx } from 'clsx'
import { useTexts } from '@/shared/i18n/useTexts'
import { DoneMark } from './DoneMark'
import styles from './FormatCount.module.css'
import type { FormatPlace } from './formatPlaces'

export function FormatCount({ places }: { readonly places: readonly FormatPlace[] }) {
  const { beerPage, series } = useTexts()
  const owned = places.filter(({ isOwned }) => isOwned).length
  const isComplete = owned === places.length
  return (
    <div className={clsx(styles.plank, isComplete && styles.complete)}>
      {isComplete ? beerPage.everyFormat : series.outOf(owned, places.length)}
      {isComplete && <DoneMark />}
    </div>
  )
}
