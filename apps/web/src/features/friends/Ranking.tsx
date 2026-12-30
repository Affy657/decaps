import { clsx } from 'clsx'
import { useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { WorldPlace } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import type { NumberName } from '@/shared/shownNumbers'
import { arrivalRank } from './arrivalRank'
import { firstHiddenPosition, foldRanking, isAfterGap } from './ranking'
import styles from './Ranking.module.css'
import { RankingRow } from './RankingRow'

const PLACES_KEY = 'places'
const WHOLE = 'whole'

type RankingProps = {
  readonly places: readonly WorldPlace[]
  readonly title: string
  readonly risesAs: NumberName
  readonly seeWhole: string
}

export function Ranking({ places, title, risesAs, seeWhole }: RankingProps) {
  const [address] = useSearchParams()
  const navigate = useNavigate()
  const listRef = useRef<HTMLOListElement>(null)
  const folded = foldRanking(places)
  const shown = address.get(PLACES_KEY) === WHOLE ? places : folded
  const longest = places[0]?.beerCount ?? 0
  const unfold = async () => {
    const unfolded = new URLSearchParams(address)
    unfolded.set(PLACES_KEY, WHOLE)
    await navigate(
      { search: `?${unfolded}` },
      { replace: true, preventScrollReset: true, flushSync: true },
    )
    listRef.current?.querySelectorAll('a').item(firstHiddenPosition(places, folded)).focus()
  }
  return (
    <>
      <Card className={styles.card}>
        <ol ref={listRef} className={styles.places} aria-label={title}>
          {shown.map((place, position) => (
            <NearbyItem
              key={place.username}
              name={`${title} ${place.username}`}
              place={position}
              className={clsx(
                styles.place,
                place.isYou && styles.mine,
                isAfterGap(shown, position) && styles.afterGap,
              )}
              style={{ '--arrival-rank': arrivalRank(position) }}
            >
              <RankingRow place={place} longest={longest} risesAs={risesAs} />
            </NearbyItem>
          ))}
        </ol>
      </Card>
      {shown.length < places.length && (
        <Button variant="ghost" onClick={() => void unfold()}>
          {seeWhole}
        </Button>
      )}
    </>
  )
}
