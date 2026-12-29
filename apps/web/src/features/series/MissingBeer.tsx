import { clsx } from 'clsx'
import { Bookmark } from 'lucide-react'
import { Link } from 'react-router'
import tileStyles from '@/features/beers/BeerTile.module.css'
import { FormatOutline } from '@/features/beers/FormatOutline'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import cardStyles from '@/features/collection/BeerCard.module.css'
import type { ShownBeer } from '@/shared/api/client'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import styles from './MissingBeer.module.css'

type MissingBeerProps = {
  readonly beer: ShownBeer
  readonly isWished: boolean
}

export function MissingBeer({ beer, isWished }: MissingBeerProps) {
  const { series } = useTexts()
  return (
    <Link
      className={cardStyles.card}
      to={beerPath(beer.id)}
      aria-label={isWished ? series.missingWished(beer.name) : series.missing(beer.name)}
    >
      <span aria-hidden="true">
        <OpenedBeer beer={beer.id}>
          <span className={styles.frame}>
            <CrimpedFrame shape="portrait" look="ghost">
              <span className={styles.outline}>
                <FormatOutline format={beer.format} />
              </span>
            </CrimpedFrame>
            {isWished && (
              <span className={styles.wish}>
                <Bookmark fill="currentColor" />
              </span>
            )}
          </span>
        </OpenedBeer>
        <span className={clsx(tileStyles.name, styles.name)}>{beer.name}</span>
      </span>
    </Link>
  )
}
