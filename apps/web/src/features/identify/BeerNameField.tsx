import { Field } from '@/shared/components/Field/Field'
import { LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { Suggestions } from './Suggestions'
import type { NamedBeer } from './draft'

type BeerNameFieldProps = {
  readonly beer: NamedBeer
  readonly knownHint: string
  readonly error: string | undefined
  readonly readOnly: boolean
  readonly onChange: (beer: NamedBeer) => void
  readonly onChosen: () => void
}

export function BeerNameField({
  beer,
  knownHint,
  error,
  readOnly,
  onChange,
  onChosen,
}: BeerNameFieldProps) {
  const { identify } = useTexts()
  const isKnown = beer.knownBeer !== null
  return (
    <div>
      <Field label={identify.name} hint={isKnown ? knownHint : undefined} error={error}>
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
      {!isKnown && (
        <Suggestions
          typed={beer.name}
          onChoose={({ id, name }) => {
            onChange({ name, knownBeer: id })
            onChosen()
          }}
        />
      )}
    </div>
  )
}
