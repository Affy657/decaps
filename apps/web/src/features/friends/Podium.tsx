import { Link } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { GhostPile } from './GhostPile'
import { PileColumn } from './PileColumn'
import styles from './Podium.module.css'
import type { RankedPile } from './ranking'

const CAPS_OF_TALLEST = 13
const GHOST_HEIGHTS = [10, 6, 4]
const PLACES = [styles.first, styles.second, styles.third]

function PlaceToTake({ height }: { readonly height: number }) {
  const { friends } = useTexts()
  return (
    <Link className={styles.free} to={PATHS.findFriend} aria-label={friends.find}>
      <GhostPile falling height={height} />
      <span className={styles.plus} aria-hidden="true">
        +
      </span>
    </Link>
  )
}

export function Podium({ piles }: { readonly piles: readonly RankedPile[] }) {
  const { friends } = useTexts()
  const [first] = piles
  const isAlone = piles.length === 1
  return (
    <ol className={styles.podium} aria-label={friends.podium}>
      {GHOST_HEIGHTS.map((height, place) => {
        const pile = piles[place]
        if (pile !== undefined && first !== undefined) {
          return (
            <li key={pile.username} className={PLACES[place]}>
              <PileColumn
                falling
                pile={pile}
                tallest={first.beerCount}
                capsOfTallest={CAPS_OF_TALLEST}
              />
            </li>
          )
        }
        return (
          <li key={height} className={PLACES[place]} aria-hidden={isAlone}>
            {isAlone ? <GhostPile falling height={height} /> : <PlaceToTake height={height} />}
          </li>
        )
      })}
    </ol>
  )
}

export function GhostPodium() {
  return (
    <div className={styles.podium}>
      {GHOST_HEIGHTS.map((height, place) => (
        <span key={height} className={PLACES[place]}>
          <GhostPile height={height} />
        </span>
      ))}
    </div>
  )
}
