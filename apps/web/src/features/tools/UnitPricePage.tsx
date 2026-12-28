import { Beer } from 'lucide-react'
import { useState } from 'react'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { exactAlcoholUnitsIn, type Drink } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { numberIn } from '@/shared/typedNumber'
import { useGoBack } from '@/shared/useGoBack'
import { BeerPicker } from './BeerPicker'
import styles from './Calculator.module.css'
import { drinkIn, EMPTY_DRAFT, type DrinkDraft } from './drink'
import { DrinkFields } from './DrinkFields'
import { NumberField } from './NumberField'
import { ResultCard } from './ResultCard'
import { useBeerChoices } from './useBeerChoices'

const HIGHEST_PRICE = 9999

const priceIn = (typed: string) => numberIn(typed, { decimals: 2, highest: HIGHEST_PRICE })

type UnitPriceProps = { readonly price: number | null; readonly drink: Drink | null }

function UnitPrice({ price, drink }: UnitPriceProps) {
  const { beer } = useTexts()
  const { calculators } = usePageTexts()
  const { missing } = calculators
  if (drink === null) {
    return <ResultCard result={null} detail={price === null ? missing.both : missing.beer} />
  }
  const units = exactAlcoholUnitsIn(drink)
  if (units === 0) return <ResultCard result={null} detail={calculators.withoutAlcohol} />
  if (price === null) return <ResultCard result={null} detail={missing.price} />
  return (
    <ResultCard
      result={{
        label: calculators.unitPrice,
        value: calculators.amount(price / units),
      }}
      detail={calculators.contains(beer.alcoholUnits(units))}
    />
  )
}

export function UnitPricePage() {
  const { beer, common, tools } = useTexts()
  const { calculators } = usePageTexts()
  const goBack = useGoBack(PATHS.tools)
  const choices = useBeerChoices()
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [typedPrice, setTypedPrice] = useState('')
  const [isPicking, setIsPicking] = useState(false)
  const pick = (picked: DrinkDraft) => {
    setDraft(picked)
    setIsPicking(false)
  }
  return (
    <Screen
      title={tools.unitPrice}
      info={{
        ariaLabel: common.about(beer.alcoholUnitName),
        icon: Beer,
        text: beer.alcoholUnitRule,
      }}
      onBack={goBack}
    >
      <div className={styles.calculator}>
        <UnitPrice price={priceIn(typedPrice)} drink={drinkIn(draft)} />
        <Card className={styles.card}>
          <DrinkFields
            draft={draft}
            choices={choices}
            onChange={setDraft}
            onOpenPicker={() => setIsPicking(true)}
          />
          <NumberField
            label={calculators.price}
            value={typedPrice}
            problem={calculators.priceProblem}
            read={priceIn}
            onChange={setTypedPrice}
          />
        </Card>
      </div>
      <Sheet
        open={isPicking}
        title={calculators.whichBeer}
        closeLabel={common.close}
        onClose={() => setIsPicking(false)}
      >
        <BeerPicker choices={choices} onPick={pick} />
      </Sheet>
    </Screen>
  )
}
