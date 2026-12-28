import type { ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerWords } from './BeerWords'
import { GivenRating } from './GivenRating'
import { OutcomeScreen } from './OutcomeScreen'
import { StagedBeer } from './StagedBeer'

type OwnedScreenProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat | null
  readonly children: ReactNode
}

export function OwnedScreen({ beer, format, children }: OwnedScreenProps) {
  const texts = useTexts()
  const rating = beer.rating !== null && { cap: <GivenRating rating={beer.rating} /> }
  return (
    <OutcomeScreen
      title={texts.alreadyOwned.title}
      stage={<StagedBeer beer={beer} format={format} {...rating} />}
    >
      <BeerWords beer={beer} />
      {children}
    </OutcomeScreen>
  )
}
