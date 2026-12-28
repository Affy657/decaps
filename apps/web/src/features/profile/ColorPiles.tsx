import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { pileCaps } from '@/features/beers/pileCaps'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import type { BeerColor } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import type { ColorCount } from './collectionStatistics'
import styles from './ColorPiles.module.css'
import { SectionHeading } from './SectionHeading'

const TALLEST_PILE = 10

type PathOfColor = (color: BeerColor) => string

type ColorPileProps = ColorCount & { readonly tallest: number; readonly pathOf: PathOfColor }

function ColorPile({ color, beerCount, tallest, pathOf }: ColorPileProps) {
  const { beer, profile } = useTexts()
  const isEmpty = beerCount === 0
  const caps = isEmpty ? [color] : pileCaps([{ color, beerCount }], tallest, TALLEST_PILE)
  const pile = (
    <>
      <strong className={clsx(styles.count, isEmpty && styles.unseen)}>{beerCount}</strong>{' '}
      <PileOfCaps ghost={isEmpty} caps={caps} />
      <span className={styles.color}>
        {color === null ? profile.otherColor : beer.colors[color]}
      </span>
    </>
  )
  return color === null || isEmpty ? (
    <span className={styles.pile}>{pile}</span>
  ) : (
    <Link className={styles.pile} to={pathOf(color)}>
      {pile}
    </Link>
  )
}

type ColorPilesProps = {
  readonly beerCount: number
  readonly colors: readonly ColorCount[]
  readonly pathOf: PathOfColor
  readonly children?: ReactNode
}

export function ColorPiles({ beerCount, colors, pathOf, children }: ColorPilesProps) {
  const { collection } = useTexts()
  const title = collection.beers(beerCount)
  const tallest = Math.max(...colors.map((counted) => counted.beerCount))
  return (
    <section className={styles.colors}>
      <SectionHeading title={title}>{children}</SectionHeading>
      <ul className={styles.piles} aria-label={title}>
        {colors.map((counted) => (
          <li key={counted.color} className={styles.place}>
            <ColorPile {...counted} tallest={tallest} pathOf={pathOf} />
          </li>
        ))}
      </ul>
    </section>
  )
}
