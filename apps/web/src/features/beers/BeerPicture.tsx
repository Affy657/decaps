import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FORMAT_KINDS, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { photoOf } from './beerPhotos'
import styles from './BeerPicture.module.css'
import { BrandCap } from './BrandCap'

type BeerPictureProps = {
  readonly name: string
  readonly format: BeerFormat | null
}

export function BeerPicture({ name, format }: BeerPictureProps) {
  const texts = useTexts()
  const photo = photoOf({ name, format })
  if (photo === undefined || format === null) {
    return (
      <CrimpedFrame>
        <BrandCap />
      </CrimpedFrame>
    )
  }
  const alt = texts.beer.photo(texts.beer.formatKinds[FORMAT_KINDS[format]], name)
  return <img className={styles.photo} src={photo} alt={alt} />
}
