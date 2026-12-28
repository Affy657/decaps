import { useState } from 'react'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { numberIn } from '@/shared/typedNumber'
import { NumberField } from './NumberField'

const LIGHTEST = 30
const HEAVIEST = 250

function weightIn(typed: string): number | null {
  const weight = numberIn(typed, { decimals: 1, highest: HEAVIEST })
  return weight === null || weight < LIGHTEST ? null : weight
}

type WeightFieldProps = {
  readonly weight: number | null
  readonly onChange: (weight: number | null) => void
}

export function WeightField({ weight, onChange }: WeightFieldProps) {
  const { bloodAlcohol, calculators } = usePageTexts()
  const [typed, setTyped] = useState(weight === null ? '' : calculators.typedNumber(weight))
  const type = (next: string) => {
    setTyped(next)
    onChange(weightIn(next))
  }
  return (
    <NumberField
      label={bloodAlcohol.weight}
      value={typed}
      problem={bloodAlcohol.weightProblem}
      read={weightIn}
      onChange={type}
    />
  )
}
