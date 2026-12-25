import type { ReactNode } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberCollectionPath } from '@/shared/paths'
import styles from './ComparedStatistics.module.css'
import { favoriteColorOf, type MemberStatistics } from './comparison'

type ComparedStatisticsProps = {
  readonly mine: MemberStatistics
  readonly theirs: MemberStatistics
}

export function ComparedStatistics({ mine, theirs }: ComparedStatisticsProps) {
  const { beer, collection, comparison, friends } = useTexts()
  const ratingOf = ({ averageRating }: MemberStatistics) =>
    averageRating === null ? comparison.none : beer.ratingNumber(averageRating)
  const colorOf = ({ colors }: MemberStatistics) => {
    const favorite = favoriteColorOf(colors)
    return favorite === null ? comparison.none : collection.colorGroups[favorite]
  }
  const row = (title: string, read: (member: MemberStatistics) => ReactNode) => (
    <tr className={styles.row}>
      <td className={styles.figure}>{read(mine)}</td>
      <th className={styles.subject} scope="row">
        {title}
      </th>
      <td className={styles.figure}>{read(theirs)}</td>
    </tr>
  )
  return (
    <FoamPanel>
      <table className={styles.table} aria-label={comparison.statistics}>
        <colgroup>
          <col className={styles.side} />
          <col />
          <col className={styles.side} />
        </colgroup>
        <thead className={styles.unseen}>
          <tr>
            <th scope="col">{friends.you}</th>
            <th scope="col">{comparison.statistics}</th>
            <th scope="col">{theirs.username}</th>
          </tr>
        </thead>
        <tbody>
          {row(comparison.formats, ({ formatCount }) => formatCount)}
          {row(comparison.level, ({ level }) => level)}
          {row(comparison.averageRating, ratingOf)}
          {row(comparison.favoriteColor, colorOf)}
        </tbody>
      </table>
      <ButtonLink variant="secondary" to={memberCollectionPath(theirs.username)}>
        {comparison.seeCollection}
      </ButtonLink>
    </FoamPanel>
  )
}
