import { Beer } from 'lucide-react'
import { useState } from 'react'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { exactAlcoholUnitsIn, type Drink } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { numberIn } from '@/shared/typedNumber'
import { useGoBack } from '@/shared/useGoBack'
import { drinkIn, EMPTY_DRAFT, unitPriceOf } from './drink'
import { DrinkFields } from './DrinkFields'
import { Figures } from './Figures'
import { NumberField } from './NumberField'
import styles from './Calculator.module.css'

const HIGHEST_PRICE = 9999

const priceIn = (typed: string) => numberIn(typed, { decimals: 2, highest: HIGHEST_PRICE })

type UnitPriceProps = { readonly price: number; readonly drink: Drink }

function UnitPrice({ price, drink }: UnitPriceProps) {
  const { beer } = useTexts()
  const { calculators } = usePageTexts()
  const unitPrice = unitPriceOf(price, drink)
  if (unitPrice === null) return <p>{calculators.withoutAlcohol}</p>
  return (
    <Figures
      figures={[
        { name: calculators.unitPrice, value: calculators.amount(unitPrice) },
        { name: calculators.units, value: beer.alcoholUnitsNumber(exactAlcoholUnitsIn(drink)) },
      ]}
    />
  )
}

export function UnitPricePage() {
  const { beer, common, tools } = useTexts()
  const { calculators } = usePageTexts()
  const goBack = useGoBack(PATHS.tools)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [typedPrice, setTypedPrice] = useState('')
  const drink = drinkIn(draft)
  const price = priceIn(typedPrice)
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
        <Card className={styles.card}>
          <DrinkFields draft={draft} onChange={setDraft} />
          <NumberField
            label={calculators.price}
            value={typedPrice}
            problem={calculators.priceProblem}
            read={priceIn}
            onChange={setTypedPrice}
          />
          <output>
            {drink !== null && price !== null && <UnitPrice price={price} drink={drink} />}
          </output>
        </Card>
      </div>
    </Screen>
  )
}
