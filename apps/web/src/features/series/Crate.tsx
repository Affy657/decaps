import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { seriesPath } from '@/shared/paths'
import styles from './Crate.module.css'
import { CratedBeer } from './CratedBeer'
import { crateOf, type FilledSeries } from './filledSeries'

export function Crate({ series }: { readonly series: FilledSeries }) {
  const { series: texts, story } = useTexts()
  const { id, places, found, isComplete } = series
  const title = story.tell(series.title)
  const count = texts.outOf(found, places.length)
  return (
    <Link
      className={clsx(styles.crate, isComplete && styles.complete)}
      to={seriesPath(id)}
      aria-label={texts.name(title, isComplete ? texts.complete : count)}
    >
      <span className={styles.beers} aria-hidden="true">
        {crateOf(places).map((place) => (
          <CratedBeer key={place.beer.id} {...place} />
        ))}
      </span>
      <span className={clsx(styles.plank, styles.front)}>
        <span className={styles.title} style={fittingWords(title)}>
          {title}
        </span>
        {isComplete ? (
          <span className={styles.done}>
            <Check aria-hidden="true" />
          </span>
        ) : (
          <strong className={styles.count}>{count}</strong>
        )}
      </span>
      <span className={clsx(styles.plank, styles.slat)} />
    </Link>
  )
}
