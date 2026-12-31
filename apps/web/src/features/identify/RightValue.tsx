import { writtenOn, type ChangeableField, type ChangeDraft } from '@/features/collection/beerChange'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { FactField } from '@/features/collection/FactField'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'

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
  const fact = factOn(beer, draft.field, texts)
  return (
    <FactField
      draft={draft}
      label={suggestChange.right[draft.field]}
      hint={fact === null ? suggestChange.unwritten : suggestChange.written(fact)}
      problem={problem}
      readOnly={readOnly}
      onType={onType}
    />
  )
}
