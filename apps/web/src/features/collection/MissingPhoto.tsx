import { Camera } from 'lucide-react'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import type { CollectedBeer } from './collectedBeer'
import { PanelLink } from './PanelLink'

type MissingPhotoProps = {
  readonly beer: Pick<CollectedBeer, 'id' | 'formats'>
  readonly format: BeerFormat
}

export function MissingPhoto({ beer, format }: MissingPhotoProps) {
  const { beerPage } = useTexts()
  return (
    <PanelLink
      to={beerPhotoPath(beer.id, format)}
      icon={Camera}
      title={beer.formats.length > 1 ? beerPage.formatPhotoMissing : beerPage.photoMissing}
      detail={beerPage.takeItsPhoto}
      replace
    />
  )
}
