import { ChevronRight } from 'lucide-react'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { BeerWords } from './BeerWords'
import styles from './ChosenBeer.module.css'
import type { BeerChoice } from './drink'
import { useChoiceTexts } from './useChoiceTexts'

type ChosenBeerProps = {
  readonly choice: BeerChoice | undefined
  readonly focused: boolean
  readonly onOpen: () => void
}

export function ChosenBeer({ choice, focused, onOpen }: ChosenBeerProps) {
  const { calculators } = usePageTexts()
  const { factsOf, sentenceOf } = useChoiceTexts()
  return (
    <button
      ref={focused ? focusOnMount : undefined}
      type="button"
      className={styles.beer}
      aria-label={choice && calculators.change(sentenceOf(choice))}
      onClick={onOpen}
    >
      <BeerWords choice={choice} name={choice?.beer.name ?? calculators.choose}>
        {choice && factsOf(choice)}
      </BeerWords>
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </button>
  )
}
