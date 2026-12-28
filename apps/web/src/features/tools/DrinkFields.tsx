import { useMemo } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { formatInSentence } from '@/features/collection/formatName'
import { useCollection } from '@/features/collection/useCollection'
import { SelectField } from '@/shared/components/SelectField/SelectField'
import { strengthIn } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { choicesIn, EMPTY_DRAFT, volumeIn, writtenChoice, type DrinkDraft } from './drink'
import styles from './DrinkFields.module.css'
import { NumberField } from './NumberField'

const NO_BEER: readonly CollectedBeer[] = []

type DrinkFieldsProps = {
  readonly draft: DrinkDraft
  readonly isNeeded?: boolean
  readonly onChange: (draft: DrinkDraft) => void
}

export function DrinkFields({ draft, isNeeded = false, onChange }: DrinkFieldsProps) {
  const texts = useTexts()
  const { calculators } = usePageTexts()
  const beers = useCollection().collection?.beers ?? NO_BEER
  const choices = useMemo(() => new Map(choicesIn(beers).map((one) => [one.key, one])), [beers])

  const nameOf = (key: string) => {
    const choice = choices.get(key)
    if (choice === undefined) return key
    return calculators.beerInFormat(choice.beer.name, formatInSentence(choice.format, texts))
  }
  const choose = (key: string | null) => {
    const choice = key === null ? undefined : choices.get(key)
    onChange(choice === undefined ? EMPTY_DRAFT : writtenChoice(choice, calculators.typedNumber))
  }

  return (
    <>
      {choices.size > 0 && (
        <SelectField
          label={calculators.beer}
          choices={[...choices.keys()]}
          value={draft.choice}
          noneLabel={calculators.otherBeer}
          nameOf={nameOf}
          onChange={choose}
        />
      )}
      <div className={styles.numbers}>
        <NumberField
          label={calculators.volume}
          value={draft.volume}
          problem={calculators.volumeProblem}
          isNeeded={isNeeded}
          read={volumeIn}
          onChange={(volume) => onChange({ ...draft, volume })}
        />
        <NumberField
          label={calculators.strength}
          value={draft.strength}
          problem={calculators.strengthProblem}
          isNeeded={isNeeded}
          read={strengthIn}
          onChange={(strength) => onChange({ ...draft, strength })}
        />
      </div>
    </>
  )
}
