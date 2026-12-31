import { BackStep } from '@/shared/BackStep'
import { useTexts } from '@/shared/i18n/useTexts'
import { PhotoReview } from './PhotoReview'
import { TakePhoto } from './TakePhoto'
import type { BeerPhotos } from './useBeerPhotos'

type TakePhotosProps = {
  readonly photos: Pick<BeerPhotos, 'front' | 'back' | 'skipBack'>
  readonly onCancel: () => void
}

export function TakePhotos({ photos: { front, back, skipBack }, onCancel }: TakePhotosProps) {
  const { identify } = useTexts()
  const side = front.photo?.problem === null ? back : front

  const backSide =
    front.photo === null ? undefined : { frontAddress: front.photo.address, onSkip: skipBack }

  if (side.photo !== null) {
    return (
      <>
        <BackStep onBack={side.dropPhoto} />
        <PhotoReview
          photoAddress={side.photo.address}
          problem={side.photo.problem}
          keepLabel={identify.keepPhoto}
          onKeep={side.acceptPhoto}
          onRetake={side.dropPhoto}
        />
      </>
    )
  }
  return (
    <>
      <BackStep onBack={front.photo === null ? onCancel : front.dropPhoto} />
      <TakePhoto
        title={front.photo === null ? identify.photoTitle : identify.backTitle}
        container={front.container}
        back={backSide}
        onAim={front.aimAt}
        onShot={side.keepShot}
        onCancel={onCancel}
      />
    </>
  )
}
