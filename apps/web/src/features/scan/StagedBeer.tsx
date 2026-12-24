import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { Cap } from '@/shared/components/Cap/Cap'
import type { BeerFormat } from '@/shared/domain/format'
import slapStyles from './slap.module.css'
import styles from './StagedBeer.module.css'

type StagedBeerProps = {
  readonly name: string
  readonly photo: string | null
  readonly format: BeerFormat
  readonly otherFormat?: BeerFormat | undefined
  readonly cap?: ReactNode
  readonly uncapping?: boolean
}

export function StagedBeer({
  name,
  photo,
  format,
  otherFormat,
  cap,
  uncapping = false,
}: StagedBeerProps) {
  return (
    <>
      <div className={clsx(styles.beer, otherFormat !== undefined && styles.pair)}>
        {otherFormat !== undefined && (
          <div className={styles.other}>
            <BeerPicture name={name} photo={photo} format={otherFormat} />
          </div>
        )}
        <div className={clsx(slapStyles.slap, styles.front)}>
          <BeerPicture name={name} photo={photo} format={format} />
        </div>
      </div>
      {cap !== undefined && (
        <div className={clsx(styles.cap, uncapping ? styles.uncapping : slapStyles.slap)}>
          <Cap>{cap}</Cap>
        </div>
      )}
      <div className={clsx(slapStyles.slap, styles.format)}>
        <FormatTag format={format} />
      </div>
    </>
  )
}
