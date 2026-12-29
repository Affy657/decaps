import { Beer } from 'lucide-react'
import { useState, type SyntheticEvent } from 'react'
import { Screen } from '@/features/friends/Screen'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { exactAlcoholUnitsIn, type Drink } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { rememberBeer } from '@/shared/recentBeers'
import { numberIn } from '@/shared/typedNumber'
import { useGoBack } from '@/shared/useGoBack'
import { BeerPicker } from './BeerPicker'
import styles from './Calculator.module.css'
import { ComparedPrices } from './ComparedPrices'
import { drinkIn, EMPTY_DRAFT, type DrinkDraft } from './drink'
import { DrinkFields } from './DrinkFields'
import { NumberField } from './NumberField'
import { ResultCard } from './ResultCard'
import { unitPriceOf } from './unitPrice'
import { choiceNamed, useBeerChoices } from './useBeerChoices'
import { useComparedPrices } from './useComparedPrices'

const HIGHEST_PRICE = 9999
const EMPTY_CALCULATION = { drink: EMPTY_DRAFT, price: '', isChecked: false }

const priceIn = (typed: string) => numberIn(typed, { decimals: 2, highest: HIGHEST_PRICE })

type UnitPriceProps = { readonly price: number | null; readonly drink: Drink | null }

function UnitPrice({ price, drink }: UnitPriceProps) {
  const { beer } = useTexts()
  const { calculators } = usePageTexts()
  const { missing } = calculators
  if (drink === null) {
    return <ResultCard result={null} detail={price === null ? missing.both : missing.beer} />
  }
  const unitPrice = unitPriceOf(price ?? 0, drink)
  if (unitPrice === null) return <ResultCard result={null} detail={calculators.withoutAlcohol} />
  if (price === null) return <ResultCard result={null} detail={missing.price} />
  return (
    <ResultCard
      result={{
        label: calculators.unitPrice,
        value: calculators.amount(unitPrice),
      }}
      detail={calculators.contains(beer.alcoholUnits(exactAlcoholUnitsIn(drink)))}
    />
  )
}

export function UnitPricePage() {
  const { beer, common, tools } = useTexts()
  const { calculators } = usePageTexts()
  const goBack = useGoBack(PATHS.tools)
  const choices = useBeerChoices()
  const [draft, setDraft] = useState(EMPTY_CALCULATION)
  const [isPicking, setIsPicking] = useState(false)
  const { add, ...comparison } = useComparedPrices()
  const drink = drinkIn(draft.drink)
  const price = priceIn(draft.price)
  const change = (changes: { readonly drink?: DrinkDraft; readonly price?: string }) =>
    setDraft((last) => ({ ...last, ...changes, isChecked: false }))
  const compare = (event: SyntheticEvent) => {
    event.preventDefault()
    if (drink === null || price === null) {
      setDraft((last) => ({ ...last, isChecked: true }))
      return
    }
    if (unitPriceOf(price, drink) === null) return
    const choice = choiceNamed(choices, draft.drink.choice)
    if (choice === undefined) rememberBeer(drink)
    add({ ...drink, name: choice?.beer.name ?? null, price })
    setDraft(EMPTY_CALCULATION)
  }
  const pick = (picked: DrinkDraft) => {
    change({ drink: picked })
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
        <UnitPrice price={price} drink={drink} />
        <Card>
          <form className={styles.card} noValidate onSubmit={compare}>
            <DrinkFields
              draft={draft.drink}
              choices={choices}
              isNeeded={draft.isChecked}
              onChange={(changed) => change({ drink: changed })}
              onOpenPicker={() => setIsPicking(true)}
            />
            <NumberField
              label={calculators.price}
              value={draft.price}
              problem={calculators.priceProblem}
              isNeeded={draft.isChecked}
              read={priceIn}
              onChange={(typed) => change({ price: typed })}
            />
            <Button type="submit" fullWidth>
              {calculators.compare}
            </Button>
          </form>
        </Card>
        {comparison.prices.length > 0 && <ComparedPrices {...comparison} />}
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
