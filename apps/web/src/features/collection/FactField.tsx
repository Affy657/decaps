import { Field } from '@/shared/components/Field/Field'
import { BEER_COLORS, BEER_STYLES, LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import type { ChangeDraft } from './beerChange'
import { ChipGroup } from './ChipGroup'

type FactFieldProps = {
  readonly draft: ChangeDraft
  readonly label: string
  readonly hint?: string
  readonly problem: string | undefined
  readonly readOnly: boolean
  readonly onType: (typed: string) => void
}

export function FactField({ draft, label, hint, problem, readOnly, onType }: FactFieldProps) {
  const { beer } = useTexts()
  const { field, typed } = draft
  const choice = { title: label, hint, problem, onPress: onType }
  if (field === 'color') {
    return (
      <ChipGroup
        {...choice}
        options={BEER_COLORS}
        nameOf={(color) => beer.colors[color]}
        isSelected={(color) => color === typed}
      />
    )
  }
  if (field === 'style') {
    return (
      <ChipGroup
        {...choice}
        options={BEER_STYLES}
        nameOf={(style) => beer.styles[style]}
        isSelected={(style) => style === typed}
      />
    )
  }
  return (
    <Field label={label} hint={hint} error={problem}>
      {(control) => (
        <input
          {...control}
          type="text"
          name={field}
          autoComplete="off"
          inputMode={field === 'name' ? 'text' : 'decimal'}
          maxLength={LONGEST_BEER_NAME}
          readOnly={readOnly}
          value={typed}
          onChange={(event) => onType(event.target.value)}
        />
      )}
    </Field>
  )
}
