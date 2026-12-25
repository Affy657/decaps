import { Link } from 'react-router'
import { filteredMemberCollectionPath } from '@/features/collection/collectionView'
import { Cap } from '@/shared/components/Cap/Cap'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerColors.module.css'
import type { ColorCount } from './collectionStatistics'

type CountedColorProps = {
  readonly username: string
  readonly color: BeerColor
  readonly beerCount: number
}

function CountedColor({ username, color, beerCount }: CountedColorProps) {
  const { collection } = useTexts()
  const counted = (
    <>
      <Cap>{beerCount}</Cap>
      <span className={styles.color}>{collection.colorGroups[color]}</span>
    </>
  )
  return beerCount === 0 ? (
    <span className={styles.counted}>{counted}</span>
  ) : (
    <Link className={styles.counted} to={filteredMemberCollectionPath(username, color)}>
      {counted}
    </Link>
  )
}

type BeerColorsProps = {
  readonly username: string
  readonly beerCount: number
  readonly colors: readonly ColorCount[]
}

export function BeerColors({ username, beerCount, colors }: BeerColorsProps) {
  const texts = useTexts()
  const title = texts.collection.beers(beerCount)
  const uncolored = colors.find(({ color }) => color === null)
  return (
    <section>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.colors} aria-label={title}>
        {BEER_COLORS.map((color, position) => (
          <li key={color} className={styles[color]} style={{ '--arrival-rank': position }}>
            <CountedColor
              username={username}
              color={color}
              beerCount={colors.find((counted) => counted.color === color)?.beerCount ?? 0}
            />
          </li>
        ))}
        {uncolored !== undefined && (
          <li className={styles.uncolored} style={{ '--arrival-rank': BEER_COLORS.length }}>
            <span className={styles.counted}>
              <Cap>{uncolored.beerCount}</Cap>
              <span className={styles.color}>{texts.profile.uncolored}</span>
            </span>
          </li>
        )}
      </ul>
    </section>
  )
}
