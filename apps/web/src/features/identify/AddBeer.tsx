import { useEffect, useState } from 'react'
import { useProfile } from '@/features/account/useProfile'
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

type AddBeerProps = {
  readonly gtin: Gtin
  readonly scanId: string
  readonly onSaved: (answer: AdditionAnswer) => void
  readonly onAdded: (answer: AdditionAnswer, isNeverSeen: boolean) => void
  readonly onCancel: () => void
}

function Addition({ gtin, scanId, onSaved, onAdded, onCancel }: AddBeerProps) {
  const { identify } = useTexts()
  const [photo, setPhoto] = useState<TakenPhoto | null>(null)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [isChoosingFormat, setIsChoosingFormat] = useState(false)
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
        <WhichFormat
          text={identify.formatText}
          initialFormat={draft.format}
          onChoose={chooseFormat}
          onBack={keepFormat}
        />
      </>
    )
  }

  const send = () => {
    const content = contentOf(draft)
    if (content === null) return
    adding.mutate(
      { gtin, scanId, photo: photo.file, ...content },
      { onSuccess: (answer) => onAdded(answer, draft.knownBeer === null) },
    )
  }
  const retakePhoto = () => {
    if (!adding.isPending) setPhoto(null)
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
        onSend={send}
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
    <AdditionsBlocked onScanAgain={props.onCancel} />
  ) : (
    <Addition {...props} />
  )
}
