import { clsx } from 'clsx'
import { Link } from 'react-router'
import { pileCaps } from '@/features/beers/pileCaps'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { filteredCollectionPath } from '@/features/collection/collectionView'
import { useTexts } from '@/shared/i18n/useTexts'
import type { ColorCount } from './collectionStatistics'
import styles from './MyColors.module.css'
import { SectionHeading } from './SectionHeading'

const TALLEST_PILE = 10

type ColorPileProps = ColorCount & { readonly tallest: number }

function ColorPile({ color, beerCount, tallest }: ColorPileProps) {
  const { beer, profile } = useTexts()
  const isEmpty = beerCount === 0
  const caps = isEmpty ? [color] : pileCaps([{ color, beerCount }], tallest, TALLEST_PILE)
  const pile = (
    <>
      <strong className={clsx(styles.count, isEmpty && styles.unseen)}>{beerCount}</strong>{' '}
      <PileOfCaps falling={!isEmpty} ghost={isEmpty} caps={caps} />
      <span className={styles.color}>
        {color === null ? profile.otherColor : beer.colors[color]}
      </span>
    </>
  )
  return color === null || isEmpty ? (
    <span className={styles.pile}>{pile}</span>
  ) : (
    <Link className={styles.pile} to={filteredCollectionPath(color)}>
      {pile}
    </Link>
  )
}

type MyColorsProps = {
  readonly beerCount: number
  readonly colors: readonly ColorCount[]
}

export function MyColors({ beerCount, colors }: MyColorsProps) {
  const { collection } = useTexts()
  const title = collection.beers(beerCount)
  const tallest = Math.max(...colors.map((counted) => counted.beerCount))
  return (
    <section className={styles.colors}>
      <SectionHeading title={title} />
      <ul className={styles.piles} aria-label={title}>
        {colors.map((counted) => (
          <li key={counted.color} className={styles.place}>
            <ColorPile {...counted} tallest={tallest} />
          </li>
        ))}
      </ul>
    </section>
  )
}
