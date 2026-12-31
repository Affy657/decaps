import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { formatInSentence } from '@/features/collection/formatName'
import { BackStep } from '@/shared/BackStep'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { PhotoReview } from './PhotoReview'
import { TakePhoto } from './TakePhoto'
import type { TakenBetterPhoto } from './useBetterPhoto'

type BetterPhotoCameraProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat
  readonly better: TakenBetterPhoto
}

export function BetterPhotoCamera({ beer, format, better }: BetterPhotoCameraProps) {
  const texts = useTexts()
  const { identify, suggestChange } = texts
  const { step, photo, container, aimAt, aim, keepShot, acceptPhoto, leaveCamera } = better
  if (step === 'doubtful' && photo !== null) {
    return (
      <>
        <BackStep onBack={aim} />
        <PhotoReview
          photoAddress={photo.address}
          problem={photo.problem}
          keepLabel={identify.keepPhoto}
          onKeep={acceptPhoto}
          onRetake={aim}
        />
      </>
    )
  }
  return (
    <>
      <BackStep onBack={leaveCamera} />
      <TakePhoto
        title={suggestChange.newPhoto}
        caption={identify.beerInFormat(beer.name, formatInSentence(format, texts))}
        container={container}
        onAim={aimAt}
        onShot={keepShot}
        onCancel={leaveCamera}
      />
    </>
  )
}
