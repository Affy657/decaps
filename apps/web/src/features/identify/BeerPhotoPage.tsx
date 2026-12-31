import { Navigate, NavigationType, useNavigate, useNavigationType, useParams } from 'react-router'
import { BeerGate } from '@/features/collection/BeerGate'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { formatInSentence } from '@/features/collection/formatName'
import { problemText } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import { Button } from '@/shared/components/Button/Button'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { BEER_FORMATS, type BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerInFormatPath, beerPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BeerPhotoPage.module.css'
import { PhotoReview } from './PhotoReview'
import { aimedContainerOf } from './photoProblem'
import { TakePhoto } from './TakePhoto'
import { useSendBeerPhoto } from './useSendBeerPhoto'
import { useTakenPhoto } from './useTakenPhoto'

function useLeavePhoto(beerId: string, format: BeerFormat): () => void {
  const beer = beerInFormatPath(beerId, format)
  const goBack = useGoBack(beer)
  const navigate = useNavigate()
  const hasReplacedScan = useNavigationType() === NavigationType.Replace
  return hasReplacedScan ? () => void navigate(beer, { replace: true }) : goBack
}

type BeerPhotoProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat
}

function BeerPhoto({ beer, format }: BeerPhotoProps) {
  const texts = useTexts()
  const { identify } = texts
  const caption = identify.beerInFormat(beer.name, formatInSentence(format, texts))
  const leave = useLeavePhoto(beer.id, format)
  const { container, aimAt, photo, keepShot, dropPhoto } = useTakenPhoto(aimedContainerOf(format))
  const sending = useSendBeerPhoto(beer.id, format)

  if (!beer.missingPhotos.includes(format) && sending.isIdle) {
    return <Navigate to={beerPath(beer.id)} replace />
  }
  if (photo === null) {
    return (
      <TakePhoto
        title={identify.noCameraTitle}
        caption={caption}
        container={container}
        onAim={aimAt}
        onShot={keepShot}
        onCancel={leave}
      />
    )
  }

  if (sending.isSuccess) {
    return (
      <MessageScreen
        key="thanks"
        title={identify.photoThanks}
        titleRef={focusOnMount}
        description={identify.photoSent}
        picture={
          <div className={styles.photo} role="img" aria-label={identify.photo}>
            <CrimpedFrame shape="portrait" photo={photo.address} />
          </div>
        }
      >
        <Button fullWidth onClick={leave}>
          {identify.seeBeer}
        </Button>
      </MessageScreen>
    )
  }

  const problem = problemText(sending.error, texts)
  const retake = () => {
    if (sending.isPending) return
    sending.reset()
    dropPhoto()
  }
  const send = () => {
    if (!sending.isPending) sending.mutate(photo.file, { onSuccess: () => vibrate('success') })
  }
  return (
    <>
      <BackStep onBack={retake} />
      <PhotoReview
        photoAddress={photo.address}
        problem={photo.problem}
        caption={caption}
        keepLabel={photo.problem === null ? texts.common.send : identify.sendAnyway}
        keeping={sending.isPending}
        onKeep={send}
        onRetake={retake}
      >
        {problem !== undefined && (
          <p role="alert" className={styles.problem}>
            {problem}
          </p>
        )}
      </PhotoReview>
    </>
  )
}

export function BeerPhotoPage() {
  const { beerId = '', format } = useParams()
  const photographed = BEER_FORMATS.find((known) => known === format)
  if (photographed === undefined) return <Navigate to={beerPath(beerId)} replace />
  return (
    <BeerGate>
      {(beer) => (
        <main>
          <BeerPhoto key={beer.id} beer={beer} format={photographed} />
        </main>
      )}
    </BeerGate>
  )
}
