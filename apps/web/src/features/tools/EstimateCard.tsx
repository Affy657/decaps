import { Car } from 'lucide-react'
import type { DrinkLog } from '@/shared/drinkLog'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { isDangerous, isStillRising, type LevelRange } from './bloodAlcohol'
import styles from './EstimateCard.module.css'
import { ResultCard } from './ResultCard'

type EstimateCardProps = {
  readonly log: DrinkLog
  readonly estimate: LevelRange | null
  readonly now: number
}

export function EstimateCard({ log, estimate, now }: EstimateCardProps) {
  const { bloodAlcohol } = usePageTexts()
  const missing = () => {
    if (log.weight !== null) return bloodAlcohol.missing.drinks
    return log.drinks.length > 0 ? bloodAlcohol.missing.weight : bloodAlcohol.missing.both
  }
  const levelOf = (range: LevelRange) =>
    isDangerous(range) ? bloodAlcohol.dangerous : bloodAlcohol.range(range.lowest, range.highest)
  const rising = isStillRising(log.drinks, now) ? bloodAlcohol.rising : null
  return (
    <ResultCard
      result={
        estimate && { label: bloodAlcohol.estimateAt(new Date(now)), value: levelOf(estimate) }
      }
      detail={estimate === null ? missing() : rising}
    >
      <p className={styles.warning}>
        <Car className={styles.icon} aria-hidden="true" />
        {bloodAlcohol.warning}
      </p>
    </ResultCard>
  )
}
