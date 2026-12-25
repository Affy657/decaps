import { Field } from '@/shared/components/Field/Field'
import { BEER_COLORS, BEER_STYLES, LONGEST_BEER_NAME } from '@/shared/domain/beer'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { writtenOn, type ChangeableField, type ChangeDraft } from './beerChange'
import { ChipGroup } from './ChipGroup'
import type { CollectedBeer } from './collectedBeer'

function factOn(beer: CollectedBeer, field: ChangeableField, { beer: words }: Texts) {
  if (field === 'color' && beer.color !== null) return words.colors[beer.color]
  if (field === 'style' && beer.style !== null) return words.styles[beer.style]
  if (field === 'alcoholByVolume' && beer.alcoholByVolume !== null) {
    return words.alcohol(beer.alcoholByVolume)
  }
  return writtenOn(beer, field)
}

type RightValueProps = {
  readonly beer: CollectedBeer
  readonly draft: ChangeDraft
  readonly problem: string | undefined
  readonly readOnly: boolean
  readonly onType: (typed: string) => void
}

export function RightValue({ beer, draft, problem, readOnly, onType }: RightValueProps) {
  const texts = useTexts()
  const { suggestChange } = texts
  const { field, typed } = draft
  const fact = factOn(beer, field, texts)
  const help = {
    hint: fact === null ? suggestChange.unwritten : suggestChange.written(fact),
    problem,
  }
  const choice = { ...help, title: suggestChange.right[field], onPress: onType }
  if (field === 'color') {
    return (
      <ChipGroup
        {...choice}
        options={BEER_COLORS}
        nameOf={(color) => texts.beer.colors[color]}
        isSelected={(color) => color === typed}
      />
    )
  }
  if (field === 'style') {
    return (
      <ChipGroup
        {...choice}
        options={BEER_STYLES}
        nameOf={(style) => texts.beer.styles[style]}
        isSelected={(style) => style === typed}
      />
    )
  }
  return (
    <Field label={suggestChange.right[field]} hint={help.hint} error={problem}>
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
