import { useEffect, useState } from 'react'
import { useProfile } from '@/features/account/useProfile'
import { AbuseWarning } from '@/features/beers/AbuseWarning'
import { WhichFormat } from '@/features/beers/WhichFormat'
import type { AdditionAnswer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'
import { ApiError } from '@/shared/api/errors'
import { BackStep } from '@/shared/BackStep'
import { useTexts } from '@/shared/i18n/useTexts'
import { AdditionsBlocked } from './AdditionsBlocked'
import { CheckEntry } from './CheckEntry'
import { contentOf, EMPTY_DRAFT, type Draft } from './draft'
import { TakePhoto } from './TakePhoto'
import { useAddBeer } from './useAddBeer'

type TakenPhoto = { readonly file: Blob; readonly address: string }

const isBlocked = (error: Error | null) =>
  error instanceof ApiError && error.code === 'additionsBlocked'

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
  const [photo, setPhoto] = useState<TakenPhoto | null>(null)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [isChoosingFormat, setIsChoosingFormat] = useState(false)
  const [warning, setWarning] = useState<WarningStep>(isFirstAddition ? 'toWarn' : 'confirmed')
  const { identify } = useTexts()
  const adding = useAddBeer(onSaved)

  useEffect(
    () => () => {
      if (photo !== null) URL.revokeObjectURL(photo.address)
    },
    [photo],
  )

  const keepPhoto = (file: Blob) => setPhoto({ file, address: URL.createObjectURL(file) })
  const change = (changed: Draft) => {
    if (adding.isPending) return
    setDraft(changed)
    adding.reset()
  }
  const chooseFormat = (format: BeerFormat) => {
    change({ ...draft, format })
    setIsChoosingFormat(false)
  }

  if (isBlocked(adding.error)) return <AdditionsBlocked onScanAgain={onCancel} />
  if (photo === null) {
    return (
      <>
        <BackStep onBack={onCancel} />
        <TakePhoto gtin={gtin} onPhoto={keepPhoto} onCancel={onCancel} />
      </>
    )
  }
  if (isChoosingFormat) {
    const keepFormat = () => setIsChoosingFormat(false)
    return (
      <>
        <BackStep onBack={keepFormat} />
        <WhichFormat initialFormat={draft.format} onChoose={chooseFormat} onBack={keepFormat} />
      </>
    )
  }

  const content = contentOf(draft)
  const send = () => {
    if (content === null) return
    setWarning('confirmed')
    adding.mutate(
      { gtin, scanId, photo: photo.file, ...content },
      { onSuccess: (answer) => onAdded(answer, draft.knownBeer === null) },
    )
  }
  const check = () => {
    if (content !== null && warning === 'toWarn') setWarning('warning')
    else send()
  }
  const closeWarning = () => {
    if (warning === 'warning') setWarning('toWarn')
  }
  const retakePhoto = () => {
    if (adding.isPending) return
    closeWarning()
    setPhoto(null)
  }
  return (
    <>
      <BackStep onBack={retakePhoto} />
      <CheckEntry
        gtin={gtin}
        photoAddress={photo.address}
        draft={draft}
        sending={adding.isPending}
        error={adding.error}
        onChange={change}
        onChooseFormat={() => setIsChoosingFormat(!adding.isPending)}
        onRetakePhoto={retakePhoto}
        onSend={check}
      />
      <AbuseWarning
        open={warning === 'warning'}
        text={identify.reviewText}
        onSend={send}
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
