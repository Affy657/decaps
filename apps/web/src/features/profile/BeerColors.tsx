import { Cap } from '@/shared/components/Cap/Cap'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerColors.module.css'
import type { ColorCount } from './collectionStatistics'

type BeerColorsProps = {
  readonly beerCount: number
  readonly colors: readonly ColorCount[]
}

export function BeerColors({ beerCount, colors }: BeerColorsProps) {
  const texts = useTexts()
  const title = texts.collection.beers(beerCount)
  const uncolored = colors.find(({ color }) => color === null)
  return (
    <section>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.colors} aria-label={title}>
        {BEER_COLORS.map((color, position) => (
          <li key={color} className={styles[color]} style={{ '--arrival-rank': position }}>
            <Cap>{colors.find((counted) => counted.color === color)?.beerCount ?? 0}</Cap>
            <span className={styles.color}>{texts.collection.colorGroups[color]}</span>
          </li>
        ))}
        {uncolored !== undefined && (
          <li className={styles.uncolored} style={{ '--arrival-rank': BEER_COLORS.length }}>
            <Cap>{uncolored.beerCount}</Cap>
            <span className={styles.color}>{texts.profile.uncolored}</span>
          </li>
        )}
      </ul>
    </section>
  )
}
