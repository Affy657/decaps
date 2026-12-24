import { useState } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import {
  CHANGEABLE_FIELDS,
  changeIn,
  isAlreadyWritten,
  type ChangeableField,
  type ChangeDraft,
} from './beerChange'
import { ChipGroup } from './ChipGroup'
import type { CollectedBeer } from './collectedBeer'
import { RightValue } from './RightValue'
import styles from './SuggestChange.module.css'
import { useSuggestChange } from './useSuggestChange'

function problemOf(draft: ChangeDraft, beer: CollectedBeer, { suggestChange }: Texts) {
  const change = changeIn(draft)
  if (change === null) return suggestChange.invalid[draft.field]
  return isAlreadyWritten(change, beer) ? suggestChange.same : undefined
}

export function SuggestChange({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { suggestChange } = texts
  const goBack = useGoBack(`${PATHS.collection}/${beer.id}`)
  const [draft, setDraft] = useState<ChangeDraft | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const suggestion = useSuggestChange(beer.id)
  const problem = draft === null ? suggestChange.nothingChosen : problemOf(draft, beer, texts)
  const shownProblem = isChecked ? problem : undefined
  const frame = (
    <BeerFrame
      name={beer.name}
      photo={beer.photo}
      color={beer.color}
      format={beer.formats[0].format}
    />
  )

  if (suggestion.isSuccess) {
    return (
      <MessageScreen
        title={suggestChange.thanksTitle}
        titleRef={focusOnMount}
        description={suggestChange.thanksText}
        picture={frame}
      >
        <Button fullWidth onClick={goBack}>
          {suggestChange.back}
        </Button>
      </MessageScreen>
    )
  }

  const write = (field: ChangeableField, typed: string) => {
    if (suggestion.isPending) return
    setDraft({ field, typed })
    setIsChecked(false)
    suggestion.reset()
  }
  const send = () => {
    setIsChecked(true)
    const change = draft === null ? null : changeIn(draft)
    if (problem !== undefined || change === null || suggestion.isPending) return
    suggestion.mutate(change)
  }
  return (
    <BeerForm
      title={suggestChange.title}
      backLabel={suggestChange.back}
      sendLabel={texts.common.send}
      picture={<div className={styles.beer}>{frame}</div>}
      intro={
        <>
          <p>{beer.name}</p>
          <p className={styles.promise}>{suggestChange.text}</p>
        </>
      }
      problem={problemText(suggestion.error, texts)}
      sending={suggestion.isPending}
      onBack={goBack}
      onSend={send}
    >
      <ChipGroup
        title={suggestChange.wrong}
        problem={draft === null ? shownProblem : undefined}
        options={CHANGEABLE_FIELDS}
        names={suggestChange.fields}
        isSelected={(field) => field === draft?.field}
        onPress={(field) => write(field, field === 'name' ? beer.name : '')}
      />
      {draft !== null && (
        <RightValue
          key={draft.field}
          beer={beer}
          draft={draft}
          problem={shownProblem}
          readOnly={suggestion.isPending}
          onType={(typed) => write(draft.field, typed)}
        />
      )}
    </BeerForm>
  )
}
