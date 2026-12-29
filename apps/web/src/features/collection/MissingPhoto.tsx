import { Camera } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import { PanelLink } from './PanelLink'

type MissingPhotoProps = {
  readonly beerId: string
  readonly replace?: boolean
}

export function MissingPhoto({ beerId, replace = false }: MissingPhotoProps) {
  const { beerPage } = useTexts()
  return (
    <PanelLink
      to={beerPhotoPath(beerId)}
      icon={Camera}
      title={beerPage.photoMissing}
      detail={beerPage.takeItsPhoto}
      replace={replace}
    />
  )
}
