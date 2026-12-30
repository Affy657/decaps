import type { WorldPlace } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
import styles from './MyPlace.module.css'
import type { NumberName } from '@/shared/shownNumbers'
import { RankFigure } from './RankFigure'
import { myPlaceIn } from './ranking'

type MyPlaceProps = {
  readonly places: readonly WorldPlace[]
  readonly among: string
  readonly risesAs: NumberName
}

export function MyPlace({ places, among, risesAs }: MyPlaceProps) {
  const mine = myPlaceIn(places)
  if (mine === undefined) return null
  return (
    <Card className={styles.card}>
      <MemberBadge member={mine} />
      <RankFigure rank={mine.rank} risesAs={risesAs}>
        {among}
      </RankFigure>
    </Card>
  )
}
