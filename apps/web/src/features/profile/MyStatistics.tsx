import type { Collection } from '@/features/collection/collectedBeer'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { AverageRating } from './AverageRating'
import { BeerColors } from './BeerColors'
import {
  averageRatingOf,
  countColors,
  countFormats,
  type FormatCount,
} from './collectionStatistics'
import { favoriteBeersOf } from './favoriteChoice'
import { MyFavorites } from './MyFavorites'
import styles from './MyStatistics.module.css'

function Formats({ formats }: { readonly formats: readonly FormatCount[] }) {
  const { beer, collection, profile } = useTexts()
  const title = collection.formats(formats.reduce((total, { count }) => total + count, 0))
  return (
    <div className={styles.formats}>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.list} aria-label={title}>
        {formats.map(({ format, count }) => (
          <li key={format} className={styles.format}>
            <span>
              {profile.format(
                beer.formatKinds[FORMAT_KINDS[format]],
                beer.volume(volumeOf(format)),
              )}
            </span>
            <strong className={styles.number}>{count}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MyStatistics({ collection }: { readonly collection: Collection }) {
  const texts = useTexts()
  const { beers, progress } = collection
  return (
    <>
      <MyFavorites favorites={favoriteBeersOf(collection)} />
      <BeerColors beerCount={beers.length} colors={countColors(beers)} />
      <FoamPanel>
        <div className={styles.statistics}>
          <AverageRating average={averageRatingOf(beers)} />
          <Formats formats={countFormats(beers)} />
        </div>
        <p className={styles.level}>
          <strong className={styles.levelNumber}>{texts.newBeer.level(progress.level)}</strong>
          {`, ${texts.newBeer.remaining(progress.remainingExperience)}`}
        </p>
        <ProgressBar
          ratio={progress.levelProgress}
          ariaLabel={texts.newBeer.level(progress.level)}
        />
      </FoamPanel>
    </>
  )
}
