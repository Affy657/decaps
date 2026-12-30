import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './MyPlaces.module.css'
import { RankFigure } from './RankFigure'
import { useMyRanks } from './useMyRanks'

export function MyPlaces() {
  const { friends } = useTexts()
  const { me, amongFriends, inTheWorld } = useMyRanks()
  if (me === undefined || (amongFriends ?? inTheWorld) === null) return null
  return (
    <Card className={styles.card}>
      <MemberBadge member={me} />
      {amongFriends !== null && (
        <div className={styles.rank}>
          <RankFigure rank={amongFriends}>{friends.amongFriends}</RankFigure>
        </div>
      )}
      {inTheWorld !== null && (
        <div className={styles.rank}>
          <RankFigure rank={inTheWorld}>{friends.inTheWorld}</RankFigure>
        </div>
      )}
    </Card>
  )
}
