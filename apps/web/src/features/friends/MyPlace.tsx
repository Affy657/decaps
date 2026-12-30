import type { ReactNode } from 'react'
import type { WorldPlace } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
import type { NumberName } from '@/shared/shownNumbers'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { GhostMine } from './GhostMine'
import styles from './MyPlace.module.css'
import { RankFigure } from './RankFigure'
import { myPlaceIn } from './ranking'

type MineProps = {
  readonly places: readonly WorldPlace[] | undefined
  readonly among: string
  readonly risesAs: NumberName
}

function Mine({ places, among, risesAs }: MineProps) {
  const { leaderboard } = usePageTexts()
  if (places === undefined) return <GhostMine />
  const mine = myPlaceIn(places)
  if (mine === undefined) return <span className={styles.sortBy}>{leaderboard.sortBy}</span>
  return (
    <span className={styles.mine}>
      <RankFigure rank={mine.rank} risesAs={risesAs}>
        {among}
      </RankFigure>
      <MemberBadge member={mine} />
    </span>
  )
}

export function MyPlace({ children, ...mine }: MineProps & { readonly children: ReactNode }) {
  return (
    <Card className={styles.card}>
      <Mine {...mine} />
      {children}
    </Card>
  )
}
