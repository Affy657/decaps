import { Navigate, NavigationType, useNavigate, useNavigationType } from 'react-router'
import { BeerGate } from '@/features/collection/BeerGate'
import { favoriteFormatOf, type CollectedBeer } from '@/features/collection/collectedBeer'
import { problemText } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import { Button } from '@/shared/components/Button/Button'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { containerOf } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BeerPhotoPage.module.css'
import { PhotoReview } from './PhotoReview'
import { TakePhoto } from './TakePhoto'
import { useSendBeerPhoto } from './useSendBeerPhoto'
import { useTakenPhoto } from './useTakenPhoto'

function useLeavePhoto(beerId: string): () => void {
  const beer = beerPath(beerId)
  const goBack = useGoBack(beer)
  const navigate = useNavigate()
  const hasReplacedScan = useNavigationType() === NavigationType.Replace
  return hasReplacedScan ? () => void navigate(beer, { replace: true }) : goBack
}

function BeerPhoto({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { identify } = texts
  const leave = useLeavePhoto(beer.id)
  const { container, aimAt, photo, keepShot, dropPhoto } = useTakenPhoto(
    containerOf(favoriteFormatOf(beer)) === 'bottle' ? 'bottle' : 'can',
  )
  const sending = useSendBeerPhoto(beer.id)

  if (!beer.awaitsPhoto && sending.isIdle) return <Navigate to={beerPath(beer.id)} replace />
  if (photo === null) {
    return (
      <TakePhoto
        title={identify.noCameraTitle}
        caption={beer.name}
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
        caption={beer.name}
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
  return (
    <BeerGate>
      {(beer) => (
        <main>
          <BeerPhoto key={beer.id} beer={beer} />
        </main>
      )}
    </BeerGate>
  )
}
