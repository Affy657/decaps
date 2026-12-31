import { useEffect, useRef, useState } from 'react'
import { useProfile } from '@/features/account/useProfile'
import { AbuseWarning } from '@/features/beers/AbuseWarning'
import type { AdditionAnswer, BeerSuggestion } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'
import { ApiError } from '@/shared/api/errors'
import { BackStep } from '@/shared/BackStep'
import { useTexts } from '@/shared/i18n/useTexts'
import { matchesSearch } from '@/shared/matchesSearch'
import { AdditionsBlocked } from './AdditionsBlocked'
import { CheckEntry } from './CheckEntry'
import { contentOf, draftFor, fullNameOf, isBlank, readAlcoholFree, type Draft } from './draft'
import { LookAlikes } from './LookAlikes'
import { PhotoReview } from './PhotoReview'
import { TakePhoto } from './TakePhoto'
import { useAddBeer } from './useAddBeer'
import { useLookAlikes } from './useLookAlikes'
import { useTakenPhoto } from './useTakenPhoto'

const isBlocked = (error: Error | null) =>
  error instanceof ApiError && error.code === 'additionsBlocked'

const saysNoMoreThan = (beers: readonly BeerSuggestion[], draft: Draft) =>
  isBlank(draft.variant) && beers.map(({ name }) => name).some(matchesSearch(draft.name))

const isEnteredByAnother = (answer: AdditionAnswer) =>
  'beer' in answer && answer.beer.ownPhotos.length === 0

type WarningStep = 'toWarn' | 'warning' | 'confirmed'

type AddBeerProps = {
  readonly gtin: Gtin
  readonly scanId: string
  readonly isFirstAddition: boolean
  readonly onSaved: (answer: AdditionAnswer) => void
  readonly onAdded: (answer: AdditionAnswer, isNeverSeen: boolean) => void
  readonly onCancel: () => void
}

function Addition({ gtin, scanId, isFirstAddition, onSaved, onAdded, onCancel }: AddBeerProps) {
  const { container, aimAt, photo, keepShot, acceptPhoto, dropPhoto } = useTakenPhoto()
  const [draft, setDraft] = useState(() => draftFor(gtin))
  const [warning, setWarning] = useState<WarningStep>(isFirstAddition ? 'toWarn' : 'confirmed')
  const { identify, extras } = useTexts()
  const isBeer = draft.kind === 'beer'
  const adding = useAddBeer(onSaved)
  const lookAlikes = useLookAlikes(gtin)
  const variantRef = useRef<HTMLInputElement>(null)
  const [isVariantWanted, setIsVariantWanted] = useState(false)
  const isBusy = adding.isPending || lookAlikes.isSearching

  const change = (changed: Draft) => {
    if (isBusy) return
    setDraft(changed)
    adding.reset()
  }

  if (isBlocked(adding.error)) return <AdditionsBlocked onScanAgain={onCancel} />
  if (photo === null) {
    return (
      <>
        <BackStep onBack={onCancel} />
        <TakePhoto
          title={identify.photoTitle}
          container={container}
          onAim={aimAt}
          onShot={keepShot}
          onCancel={onCancel}
        />
      </>
    )
  }
  const send = (entry: Draft) => {
    const content = contentOf(entry, identify.alcoholFree)
    if (content === null) return
    setWarning('confirmed')
    adding.mutate(
      { gtin, scanId, photo: photo.file, ...content },
      {
        onSuccess: (answer) =>
          onAdded(answer, entry.knownBeer === null && !isEnteredByAnother(answer)),
      },
    )
  }
  const warnThenSend = (entry: Draft) => {
    if (warning === 'toWarn') setWarning('warning')
    else send(entry)
  }
  const check = () => {
    if (contentOf(draft, identify.alcoholFree) === null) return
    if (isBeer && draft.knownBeer === null) {
      const name = fullNameOf(draft, identify.alcoholFree)
      lookAlikes.askAbout({ name, alcoholFree: readAlcoholFree(draft) }, () => warnThenSend(draft))
    } else warnThenSend(draft)
  }
  const chooseLookAlike = (beer: BeerSuggestion) => {
    const chosen = { ...draft, name: beer.name, knownBeer: beer }
    lookAlikes.close()
    change(chosen)
    warnThenSend(chosen)
  }
  const declineLookAlikes = () => {
    lookAlikes.decline()
    if (saysNoMoreThan(lookAlikes.asked, draft)) setIsVariantWanted(true)
    else warnThenSend(draft)
  }
  const closeWarning = () => {
    if (warning === 'warning') setWarning('toWarn')
  }
  const retakePhoto = () => {
    if (isBusy) return
    closeWarning()
    lookAlikes.close()
    dropPhoto()
  }
  if (photo.problem !== null) {
    return (
      <>
        <BackStep onBack={retakePhoto} />
        <PhotoReview
          photoAddress={photo.address}
          problem={photo.problem}
          keepLabel={identify.keepPhoto}
          onKeep={acceptPhoto}
          onRetake={retakePhoto}
        />
      </>
    )
  }
  return (
    <>
      <BackStep onBack={retakePhoto} />
      <CheckEntry
        gtin={gtin}
        photoAddress={photo.address}
        container={container}
        draft={draft}
        variantRef={variantRef}
        isVariantWanted={isVariantWanted}
        sending={isBusy}
        error={adding.error}
        onChange={change}
        onRetakePhoto={retakePhoto}
        onSend={check}
      />
      <LookAlikes
        beers={lookAlikes.asked}
        onChoose={chooseLookAlike}
        onDecline={declineLookAlikes}
        onClose={lookAlikes.close}
        onClosed={() => {
          if (isVariantWanted) variantRef.current?.focus()
        }}
      />
      <AbuseWarning
        open={warning === 'warning'}
        text={isBeer ? identify.reviewText : extras.reviewText}
        onSend={() => send(draft)}
        onClose={closeWarning}
      />
    </>
  )
}

export function AddBeer(props: AddBeerProps) {
  const { data: profile, refetch } = useProfile()
  const isBlockedAlready = profile?.additionsBlocked === true

  useEffect(() => {
    if (isBlockedAlready) void refetch()
  }, [isBlockedAlready, refetch])

  return isBlockedAlready ? (
    <AdditionsBlocked until={profile.additionsBlockedUntil} onScanAgain={props.onCancel} />
  ) : (
    <Addition {...props} />
  )
}
