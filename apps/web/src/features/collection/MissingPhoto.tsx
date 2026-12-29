import { Camera } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPhotoPath } from '@/shared/paths'
import { PanelLink } from './PanelLink'

export function MissingPhoto({ beerId }: { readonly beerId: string }) {
  const { beerPage } = useTexts()
  return (
    <PanelLink
      to={beerPhotoPath(beerId)}
      icon={Camera}
      title={beerPage.photoMissing}
      detail={beerPage.takeItsPhoto}
      replace
    />
  )
}
