import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { Cap } from '@/shared/components/Cap/Cap'
import type { BeerFormat } from '@/shared/domain/format'
import { useMoments } from '@/shared/feedback/useMoments'
import landingStyles from './landing.module.css'
import { BEER_LANDING, CAP_LANDING, LONE_BEER_LANDING, UNCAPPING } from './moments'
import styles from './StagedBeer.module.css'

type StagedBeerProps = {
  readonly beer: PicturedBeer
  readonly format: BeerFormat | null
  readonly otherFormat?: BeerFormat | undefined
  readonly cap?: ReactNode
  readonly uncapping?: boolean
}

export function StagedBeer({ beer, format, otherFormat, cap, uncapping = false }: StagedBeerProps) {
  const landBeer = useMoments(cap === undefined ? LONE_BEER_LANDING : BEER_LANDING)
  const moveCap = useMoments(uncapping ? UNCAPPING : CAP_LANDING)
  return (
    <>
      <div className={clsx(styles.beer, otherFormat !== undefined && styles.pair)}>
        {otherFormat !== undefined && (
          <div className={styles.other}>
            <BeerPicture beer={beer} format={otherFormat} />
          </div>
        )}
        <div className={clsx(landingStyles.slap, styles.front)} onAnimationStart={landBeer}>
          <BeerPicture beer={beer} format={format} />
        </div>
      </div>
      {cap !== undefined && (
        <div
          className={clsx(styles.cap, uncapping ? styles.uncapping : landingStyles.fall)}
          onAnimationStart={moveCap}
        >
          <Cap>{cap}</Cap>
        </div>
      )}
      {format !== null && (
        <div className={clsx(uncapping ? landingStyles.slap : landingStyles.fall, styles.format)}>
          <FormatTag format={format} />
        </div>
      )}
    </>
  )
}
