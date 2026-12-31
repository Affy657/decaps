import { Info } from 'lucide-react'
import { useState } from 'react'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AddDrink } from './AddDrink'
import { AlcoholFactCard } from './AlcoholFactCard'
import { AlcoholFactDetails } from './AlcoholFactDetails'
import { LEVEL_FORMULA, UNWELL_FRIEND } from './alcoholFacts'
import { estimateFrom, isDangerous } from './bloodAlcohol'
import styles from './Calculator.module.css'
import { DrunkBeers } from './DrunkBeers'
import { EstimateCard } from './EstimateCard'
import { useBeerChoices } from './useBeerChoices'
import { useDrinkLog, useNow } from './useDrinkLog'
import { WeightField } from './WeightField'

const MOST_DRINKS = 20

function Method() {
  const { common } = useTexts()
  const { bloodAlcohol } = usePageTexts()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <IconButton
        icon={Info}
        ariaLabel={bloodAlcohol.method}
        variant="raised"
        onClick={() => setIsOpen(true)}
      />
      <Sheet
        open={isOpen}
        title={bloodAlcohol.method}
        closeLabel={common.close}
        onClose={() => setIsOpen(false)}
      >
        <div className={styles.method}>
          <AlcoholFactDetails {...LEVEL_FORMULA} />
          <p>{bloodAlcohol.privacy}</p>
        </div>
      </Sheet>
    </>
  )
}

export function BloodAlcoholPage() {
  const { tools } = useTexts()
  const { bloodAlcohol } = usePageTexts()
  const goBack = useGoBack(PATHS.profile)
  const choices = useBeerChoices()
  const { log, weigh, add, remove } = useDrinkLog()
  const { weight, drinks } = log
  const now = Math.max(useNow(), drinks[0]?.drunkAt ?? 0)
  const estimate = estimateFrom(drinks, weight, now)
  return (
    <Screen title={tools.bloodAlcohol} aside={<Method />} onBack={goBack}>
      <div className={styles.calculator}>
        <EstimateCard log={log} estimate={estimate} now={now} />
        {estimate !== null && isDangerous(estimate) && <AlcoholFactCard {...UNWELL_FRIEND} />}
        <Card>
          <WeightField weight={weight} onChange={weigh} />
        </Card>
        <Card className={styles.card}>
          <h2 className={styles.heading}>{bloodAlcohol.drinks}</h2>
          {drinks.length > 0 && (
            <DrunkBeers drinks={drinks} choices={choices} now={now} onRemove={remove} />
          )}
          {drinks.length < MOST_DRINKS ? (
            <AddDrink choices={choices} onAdd={add} />
          ) : (
            <p>{bloodAlcohol.full(MOST_DRINKS)}</p>
          )}
        </Card>
      </div>
    </Screen>
  )
}
