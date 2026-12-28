import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AddDrink } from './AddDrink'
import { AlcoholFactCard } from './AlcoholFactCard'
import { LEVEL_FORMULA, UNWELL_FRIEND } from './alcoholFacts'
import { estimateFrom, isDangerous, isStillRising } from './bloodAlcohol'
import styles from './Calculator.module.css'
import { DrunkBeers } from './DrunkBeers'
import { EstimateCard } from './EstimateCard'
import { useDrinkLog, useNow } from './useDrinkLog'
import { WeightField } from './WeightField'

const MOST_DRINKS = 20

export function BloodAlcoholPage() {
  const { common, tools } = useTexts()
  const { bloodAlcohol } = usePageTexts()
  const goBack = useGoBack(PATHS.tools)
  const now = useNow()
  const { log, weigh, add, remove } = useDrinkLog()
  const estimate = estimateFrom(log.drinks, log.weight, now)
  return (
    <Screen
      title={tools.bloodAlcohol}
      info={{ ariaLabel: common.about(tools.bloodAlcohol), text: bloodAlcohol.privacy }}
      onBack={goBack}
    >
      <div className={styles.calculator}>
        <h2 className={styles.heading}>{bloodAlcohol.estimate}</h2>
        <EstimateCard estimate={estimate} isRising={isStillRising(log.drinks, now)} />
        {estimate !== null && isDangerous(estimate) && <AlcoholFactCard {...UNWELL_FRIEND} />}
        <h2 className={styles.heading}>{bloodAlcohol.drinks}</h2>
        <Card className={styles.card}>
          <WeightField weight={log.weight} onChange={weigh} />
          {log.drinks.length > 0 && <DrunkBeers drinks={log.drinks} now={now} onRemove={remove} />}
          {log.drinks.length < MOST_DRINKS ? (
            <AddDrink onAdd={add} />
          ) : (
            <p>{bloodAlcohol.full(MOST_DRINKS)}</p>
          )}
        </Card>
        <h2 className={styles.heading}>{bloodAlcohol.method}</h2>
        <AlcoholFactCard {...LEVEL_FORMULA} />
      </div>
    </Screen>
  )
}
