import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FORMAT_KINDS, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { photoOf } from './beerPhotos'
import styles from './BeerPicture.module.css'
import { BrandCap } from './BrandCap'

type BeerPictureProps = {
  readonly name: string
  readonly photo: string | null
  readonly format: BeerFormat
}

export function BeerPicture({ name, photo, format }: BeerPictureProps) {
  const texts = useTexts()
  const catalogPhoto = photoOf({ name, format })
  const alt = texts.beer.photo(texts.beer.formatKinds[FORMAT_KINDS[format]], name)
  if (catalogPhoto !== undefined) {
    return <img className={styles.photo} src={catalogPhoto} alt={alt} />
  }
  if (photo !== null) {
    return (
      <span className={styles.framed} role="img" aria-label={alt}>
        <CrimpedFrame shape="portrait" photo={photo} />
      </span>
    )
  }
  return (
    <CrimpedFrame>
      <BrandCap />
    </CrimpedFrame>
  )
}
