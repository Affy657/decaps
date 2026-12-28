import { Chip } from '@/shared/components/Chip/Chip'
import { strengthIn } from '@/shared/domain/alcohol'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { ChosenBeer } from './ChosenBeer'
import { volumeIn, type DrinkDraft } from './drink'
import styles from './DrinkFields.module.css'
import { NumberField } from './NumberField'
import { choiceNamed, type BeerChoices } from './useBeerChoices'

const USUAL_VOLUMES = [25, 33, 50]

type DrinkFieldsProps = {
  readonly draft: DrinkDraft
  readonly choices: BeerChoices
  readonly isNeeded?: boolean
  readonly isBeerFocused?: boolean
  readonly onChange: (draft: DrinkDraft) => void
  readonly onOpenPicker: () => void
}

export function DrinkFields({
  draft,
  choices,
  isNeeded = false,
  isBeerFocused = false,
  onChange,
  onOpenPicker,
}: DrinkFieldsProps) {
  const { beer } = useTexts()
  const { calculators } = usePageTexts()
  const choice = choiceNamed(choices, draft.choice)
  return (
    <>
      {choices.size > 0 && (
        <ChosenBeer choice={choice} focused={isBeerFocused} onOpen={onOpenPicker} />
      )}
      {choice === undefined && (
        <div className={styles.shortcuts}>
          {USUAL_VOLUMES.map((centiliters) => (
            <Chip
              key={centiliters}
              selected={volumeIn(draft.volume) === centiliters}
              onClick={() => onChange({ ...draft, volume: String(centiliters) })}
            >
              {beer.volume(centiliters)}
            </Chip>
          ))}
        </div>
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
