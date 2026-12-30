import { clsx } from 'clsx'
import { Link } from 'react-router'
import { DoneMark } from '@/features/collection/DoneMark'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { useIsDrawn } from '@/shared/nearby/isDrawn'
import styles from './Crate.module.css'
import { CratedBeer } from './CratedBeer'
import type { ShownCrate } from './crates'
import { crateOf } from './filledSeries'

export function Crate({ crate }: { readonly crate: ShownCrate }) {
  const { series: texts } = useTexts()
  const isDrawn = useIsDrawn()
  const { category, title, path, places, found, isComplete } = crate
  const complete = category === 'formats' ? texts.everyFormat : texts.complete
  const count = texts.outOf(found, places.length)
  return (
    <Link
      className={clsx(styles.crate, found === 0 && styles.untouched, isComplete && styles.complete)}
      to={path}
      aria-label={texts.name(title, isComplete ? complete : count)}
    >
      <span className={styles.beers} aria-hidden="true">
        {isDrawn && crateOf(places).map((place) => <CratedBeer key={place.beer.id} {...place} />)}
      </span>
      <span className={clsx(styles.plank, styles.front)}>
        <span className={styles.title} style={fittingWords(title)}>
          {title}
        </span>
        {isComplete ? <DoneMark /> : <strong className={styles.count}>{count}</strong>}
      </span>
      <span className={clsx(styles.plank, styles.slat)} />
    </Link>
  )
}
