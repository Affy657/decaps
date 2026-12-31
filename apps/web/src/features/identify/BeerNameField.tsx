import { Field } from '@/shared/components/Field/Field'
import { LONGEST_BEER_NAME } from '@/shared/domain/beer'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { SuggestedBeer } from './SuggestedBeer'
import { Suggestions } from './Suggestions'
import styles from './BeerNameField.module.css'
import type { NamedBeer } from './draft'

type BeerNameFieldProps = {
  readonly gtin: Gtin
  readonly beer: NamedBeer
  readonly alcoholFree?: boolean | null
  readonly knownHint: string
  readonly error: string | undefined
  readonly readOnly: boolean
  readonly onChange: (beer: NamedBeer) => void
  readonly onChosen: () => void
}

export function BeerNameField({
  gtin,
  beer,
  alcoholFree = null,
  knownHint,
  error,
  readOnly,
  onChange,
  onChosen,
}: BeerNameFieldProps) {
  const { identify } = useTexts()
  return (
    <div className={styles.named}>
      <Field
        label={identify.name}
        hint={beer.knownBeer === null ? undefined : knownHint}
        error={error}
      >
        {(control) => (
          <input
            {...control}
            type="text"
            name="beer"
            placeholder={identify.nameExample}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={LONGEST_BEER_NAME}
            readOnly={readOnly}
            value={beer.name}
            onChange={(event) => onChange({ name: event.target.value, knownBeer: null })}
          />
        )}
      </Field>
      {beer.knownBeer === null ? (
        <Suggestions
          typed={beer.name}
          alcoholFree={alcoholFree}
          code={gtin}
          onChoose={(chosen) => {
            onChange({ name: chosen.name, knownBeer: chosen })
            onChosen()
          }}
        />
      ) : (
        <div className={styles.known}>
          <SuggestedBeer beer={beer.knownBeer} />
        </div>
      )}
    </div>
  )
}
