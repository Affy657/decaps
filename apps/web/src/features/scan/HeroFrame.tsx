import { photoOf } from '@/features/beers/beerPhotos'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'

const HERO_PHOTO = photoOf({ name: 'La Factice Blonde', format: 'can50' })

export function HeroFrame({ muted = false }: { readonly muted?: boolean }) {
  return <CrimpedFrame muted={muted} photo={HERO_PHOTO} />
}
