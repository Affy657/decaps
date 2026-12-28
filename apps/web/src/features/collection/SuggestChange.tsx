import { useState } from 'react'
import { AbuseWarning } from '@/features/beers/AbuseWarning'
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
  toggled,
  written,
  type ChangeDraft,
} from './beerChange'
import { ChipGroup } from './ChipGroup'
import type { CollectedBeer } from './collectedBeer'
import { RightValue } from './RightValue'
import styles from './SuggestChange.module.css'
import { useShownProblem } from './useShownProblem'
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
  const [drafts, setDrafts] = useState<readonly ChangeDraft[]>([])
  const [checked, setChecked] = useState<readonly ChangeDraft[] | null>(null)
  const [isWarned, setIsWarned] = useState(false)
  const answers = useShownProblem(checked)
  const suggestion = useSuggestChange(beer.id)
  const frame = <BeerFrame beer={beer} format={beer.formats[0].format} />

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

  const change = (latest: readonly ChangeDraft[]) => {
    if (suggestion.isPending) return
    setDrafts(latest)
    suggestion.reset()
  }
  const check = () => {
    if (suggestion.isPending) return
    setChecked(drafts)
    const isReady = drafts.every((draft) => problemOf(draft, beer, texts) === undefined)
    setIsWarned(isReady && drafts.length > 0)
  }
  const send = () => {
    setIsWarned(false)
    suggestion.mutate(drafts.map(changeIn).filter((right) => right !== null))
  }
  return (
    <>
      <BeerForm
        title={suggestChange.title}
        info={{ ariaLabel: texts.common.about(suggestChange.title), text: suggestChange.text }}
        backLabel={suggestChange.back}
        sendLabel={texts.common.send}
        picture={<div className={styles.beer}>{frame}</div>}
        intro={<p>{beer.name}</p>}
        problem={problemText(suggestion.error, texts)}
        sending={suggestion.isPending}
        onBack={goBack}
        onSend={check}
      >
        <div ref={answers} className={styles.answers}>
          <ChipGroup
            title={suggestChange.wrong}
            problem={
              drafts.length === 0 && checked !== null ? suggestChange.nothingChosen : undefined
            }
            options={CHANGEABLE_FIELDS}
            nameOf={(field) => suggestChange.fields[field]}
            isSelected={(field) => drafts.some((draft) => draft.field === field)}
            onPress={(field) => change(toggled(drafts, field, beer))}
          />
          {drafts.map((draft) => (
            <RightValue
              key={draft.field}
              beer={beer}
              draft={draft}
              problem={checked?.includes(draft) ? problemOf(draft, beer, texts) : undefined}
              readOnly={suggestion.isPending}
              onType={(typed) => change(written(drafts, { field: draft.field, typed }))}
            />
          ))}
        </div>
      </BeerForm>
      <AbuseWarning
        open={isWarned}
        text={suggestChange.abuse}
        onSend={send}
        onClose={() => setIsWarned(false)}
      />
    </>
  )
}
