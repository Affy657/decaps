import { Car } from 'lucide-react'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { isDangerous, type LevelRange } from './bloodAlcohol'
import styles from './EstimateCard.module.css'

type EstimateCardProps = { readonly estimate: LevelRange | null; readonly isRising: boolean }

function EstimatedLevel({ estimate }: { readonly estimate: LevelRange }) {
  const { bloodAlcohol } = usePageTexts()
  return (
    <p className={styles.level}>
      {isDangerous(estimate)
        ? bloodAlcohol.dangerous
        : bloodAlcohol.range(estimate.lowest, estimate.highest)}
    </p>
  )
}

export function EstimateCard({ estimate, isRising }: EstimateCardProps) {
  const { bloodAlcohol } = usePageTexts()
  return (
    <Card className={styles.card}>
      <output className={styles.estimate}>
        {estimate === null ? bloodAlcohol.nothingYet : <EstimatedLevel estimate={estimate} />}
        {estimate !== null && isRising && <p>{bloodAlcohol.rising}</p>}
      </output>
      <p className={styles.warning}>
        <Car className={styles.icon} aria-hidden="true" />
        {bloodAlcohol.warning}
      </p>
    </Card>
  )
}
