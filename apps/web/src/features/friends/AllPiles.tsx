import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AllPiles.module.css'
import { PileColumn } from './PileColumn'
import type { RankedPile } from './ranking'
import { useDrawnPiles } from './useDrawnPiles'

const PILES_IN_VIEW = 7
const CAPS_OF_TALLEST = 16

function showInTheMiddle(place: HTMLLIElement | null): void {
  const list = place?.parentElement
  if (!place || !list) return
  list.scrollLeft = place.offsetLeft - (list.clientWidth - place.offsetWidth) / 2
}

function firstInView(piles: readonly RankedPile[]): number {
  const mine = Math.max(
    0,
    piles.findIndex(({ isYou }) => isYou),
  )
  const beforeMine = mine - Math.floor(PILES_IN_VIEW / 2)
  return Math.max(0, Math.min(beforeMine, piles.length - PILES_IN_VIEW))
}

export function AllPiles({ piles }: { readonly piles: readonly RankedPile[] }) {
  const { friends } = useTexts()
  const first = firstInView(piles)
  const { isDrawn, seeMore } = useDrawnPiles(piles.length, first)
  const tallest = Math.max(...piles.map(({ beerCount }) => beerCount))
  return (
    <ol className={styles.piles} aria-label={friends.leaderboard} onScroll={seeMore}>
      {piles.map((pile, place) => (
        <li
          key={pile.username}
          className={styles.place}
          ref={pile.isYou ? showInTheMiddle : undefined}
        >
          <PileColumn
            pile={pile}
            tallest={tallest}
            capsOfTallest={CAPS_OF_TALLEST}
            drawn={isDrawn(place)}
            falling={place >= first && place < first + PILES_IN_VIEW}
          />
        </li>
      ))}
    </ol>
  )
}
