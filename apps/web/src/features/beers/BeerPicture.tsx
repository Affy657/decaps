import { Cap } from '@/shared/components/Cap/Cap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { containerOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { photoOf } from './beerPhotos'
import styles from './BeerPicture.module.css'

type BeerPictureProps = {
  readonly name: string
  readonly format: BeerFormat
}

export function BeerPicture({ name, format }: BeerPictureProps) {
  const texts = useTexts()
  const photo = photoOf(name, format)
  if (photo === undefined) {
    return (
      <CrimpedFrame>
        <Cap>{texts.common.appName}</Cap>
      </CrimpedFrame>
    )
  }
  const alt = texts.beer.photo(texts.beer.containerKinds[containerOf(format)], name)
  return <img className={styles.photo} src={photo} alt={alt} />
}
