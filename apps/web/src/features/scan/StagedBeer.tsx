import { clsx } from 'clsx'
import type { ComponentProps, ReactNode } from 'react'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { Cap } from '@/shared/components/Cap/Cap'
import type { BeerFormat } from '@/shared/domain/format'
import { useMoments } from '@/shared/feedback/useMoments'
import landingStyles from './landing.module.css'
import { BEER_LANDING, CAP_LANDING, LONE_BEER_LANDING, UNCAPPING } from './moments'
import styles from './StagedBeer.module.css'

type CapTone = ComponentProps<typeof Cap>['tone']

type StagedCapProps = {
  readonly tone: CapTone
  readonly uncapping: boolean
  readonly children: ReactNode
}

function StagedCap({ tone = 'brown', uncapping, children }: StagedCapProps) {
  const moveCap = useMoments(uncapping ? UNCAPPING : CAP_LANDING)
  return (
    <div
      className={clsx(styles.cap, uncapping ? styles.uncapping : landingStyles.fall)}
      onAnimationStart={moveCap}
    >
      <Cap tone={tone}>{children}</Cap>
    </div>
  )
}

type StagedFormatProps = {
  readonly format: BeerFormat | null
  readonly sticks: boolean
}

function StagedFormat({ format, sticks }: StagedFormatProps) {
  if (format === null) return null
  return (
    <div className={clsx(sticks ? landingStyles.slap : landingStyles.fall, styles.format)}>
      <FormatTag format={format} />
    </div>
  )
}

type StagedBeerProps = {
  readonly beer: PicturedBeer
  readonly format: BeerFormat | null
  readonly otherFormat?: BeerFormat | undefined
  readonly cap?: ReactNode
  readonly capKey?: string
  readonly capTone?: CapTone
  readonly uncapping?: boolean | undefined
  readonly opensUncapping?: boolean
  readonly mood?: 'waiting' | 'refused' | undefined
}

export function StagedBeer({
  beer,
  format,
  otherFormat,
  cap,
  capKey = 'only',
  capTone,
  uncapping = false,
  opensUncapping = false,
  mood,
}: StagedBeerProps) {
  const landBeer = useMoments(cap === undefined ? LONE_BEER_LANDING : BEER_LANDING)
  return (
    <>
      <div
        className={clsx(
          styles.beer,
          otherFormat !== undefined && styles.pair,
          mood !== undefined && styles[mood],
        )}
      >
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
        <StagedCap key={capKey} tone={capTone} uncapping={uncapping}>
          {cap}
        </StagedCap>
      )}
      <StagedFormat format={format} sticks={opensUncapping} />
    </>
  )
}
