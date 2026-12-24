import { Cap } from '@/shared/components/Cap/Cap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerFrame.module.css'
import { photoOf } from './beerPhotos'

type BeerFrameProps = {
  readonly name: string
  readonly color: BeerColor
  readonly format: BeerFormat
}

export function BeerFrame({ name, color, format }: BeerFrameProps) {
  const texts = useTexts()
  const photo = photoOf(name, format)
  return (
    <CrimpedFrame shape="portrait" photo={photo} beerColor={color}>
      {photo === undefined && (
        <span className={styles.brand}>
          <Cap>{texts.common.appName}</Cap>
        </span>
      )}
    </CrimpedFrame>
  )
}
