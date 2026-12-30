import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FORMAT_KINDS, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { useBrokenPhoto } from '@/shared/useBrokenPhoto'
import { cutOutOf, ownPhotoOf, type PicturedBeer } from './beerPhotos'
import styles from './BeerPicture.module.css'
import { BeerSilhouette } from './BeerSilhouette'
import { BrandCap } from './BrandCap'
import { OutlinedFrame } from './OutlinedFrame'

type BeerPictureProps = {
  readonly beer: PicturedBeer
  readonly format: BeerFormat | null
}

export function BeerPicture({ beer, format }: BeerPictureProps) {
  const texts = useTexts()
  const cutOut = cutOutOf(beer, format, 'large')
  const { isBroken, watch } = useBrokenPhoto(cutOut)
  const alt =
    format === null
      ? beer.name
      : texts.beer.photo(texts.beer.formatKinds[FORMAT_KINDS[format]], beer.name)
  if (beer.isToFind === true) {
    return <OutlinedFrame format={format} isToFind look="strongGhost" />
  }
  if (cutOut !== undefined && !isBroken) {
    return <img ref={watch} loading="lazy" className={styles.photo} src={cutOut} alt={alt} />
  }
  const fallback =
    format === null ? (
      <BrandCap />
    ) : (
      <BeerSilhouette name={beer.name} color={beer.color} format={format} />
    )
  const ownPhoto = ownPhotoOf(beer, format)
  if (ownPhoto !== undefined) {
    return (
      <span className={styles.framed} role="img" aria-label={alt}>
        <CrimpedFrame shape="portrait" photo={ownPhoto} fallback={fallback} />
      </span>
    )
  }
  return <CrimpedFrame fallback={fallback} />
}
