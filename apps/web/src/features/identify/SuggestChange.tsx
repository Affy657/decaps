import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { AbuseWarning } from '@/features/beers/AbuseWarning'
import { BeerForm } from '@/features/beers/BeerForm'
import { BeerFrame } from '@/features/beers/BeerFrame'
import {
  CHANGEABLE_FIELDS,
  changeIn,
  isAlreadyWritten,
  toggled,
  written,
  type ChangeDraft,
} from '@/features/collection/beerChange'
import { ChipGroup } from '@/features/collection/ChipGroup'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerInFormatPath, FORMAT_KEY } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { BetterPhoto } from './BetterPhoto'
import { BetterPhotoCamera } from './BetterPhotoCamera'
import { RightValue } from './RightValue'
import styles from './SuggestChange.module.css'
import { useBetterPhoto } from './useBetterPhoto'
import { useSendChange } from './useSendChange'
import { useShownProblem } from './useShownProblem'

const CHOICES = ['photo', ...CHANGEABLE_FIELDS] as const

function problemOf(draft: ChangeDraft, beer: CollectedBeer, { suggestChange }: Texts) {
  const change = changeIn(draft)
  if (change === null) return suggestChange.invalid[draft.field]
  return isAlreadyWritten(change, beer) ? suggestChange.same : undefined
}

function useChangedFormat({ formats }: CollectedBeer) {
  const [address] = useSearchParams()
  const asked = address.get(FORMAT_KEY)
  return (formats.find(({ format }) => format === asked) ?? formats[0]).format
}

export function SuggestChange({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { suggestChange } = texts
  const format = useChangedFormat(beer)
  const goBack = useGoBack(beerInFormatPath(beer.id, format))
  const [drafts, setDrafts] = useState<readonly ChangeDraft[]>([])
  const [checked, setChecked] = useState<readonly ChangeDraft[] | null>(null)
  const [isWarned, setIsWarned] = useState(false)
  const answers = useShownProblem(checked)
  const suggestion = useSendChange(beer.id, format)
  const better = useBetterPhoto(format)
  const frame = <BeerFrame beer={beer} format={format} />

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

  if (better.step !== 'settled') {
    return <BetterPhotoCamera beer={beer} format={format} better={better} />
  }

  const { photo } = better
  const isEmpty = drafts.length === 0 && photo === null
  const change = (latest: readonly ChangeDraft[]) => {
    if (suggestion.isPending) return
    setDrafts(latest)
    suggestion.reset()
  }
  const changePhoto = (step: () => void) => {
    if (suggestion.isPending) return
    suggestion.reset()
    step()
  }
  const pressPhoto = () => changePhoto(photo === null ? better.aim : better.dropPhoto)
  const check = () => {
    if (suggestion.isPending) return
    setChecked(drafts)
    const isReady = drafts.every((draft) => problemOf(draft, beer, texts) === undefined)
    setIsWarned(isReady && !isEmpty)
  }
  const send = () => {
    setIsWarned(false)
    suggestion.mutate({
      photo: photo?.file,
      corrections: drafts.map(changeIn).filter((right) => right !== null),
    })
  }
  return (
    <>
      <BeerForm
        title={suggestChange.title}
        info={{ title: suggestChange.title, text: suggestChange.text }}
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
            title={suggestChange.what}
            problem={isEmpty && checked !== null ? suggestChange.nothingChosen : undefined}
            options={CHOICES}
            nameOf={(choice) => suggestChange.fields[choice]}
            isSelected={(choice) =>
              choice === 'photo' ? photo !== null : drafts.some(({ field }) => field === choice)
            }
            onPress={(choice) =>
              choice === 'photo' ? pressPhoto() : change(toggled(drafts, choice, beer))
            }
          />
          {photo !== null && (
            <BetterPhoto address={photo.address} onRetake={() => changePhoto(better.aim)} />
          )}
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
