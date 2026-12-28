import type { ReactNode } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberCollectionPath } from '@/shared/paths'
import styles from './ComparedStatistics.module.css'
import { favoriteColorOf, type MemberStatistics } from './comparison'
import { FacingTable } from './FacingTable'

type ComparedStatisticsProps = {
  readonly mine: MemberStatistics
  readonly theirs: MemberStatistics
}

export function ComparedStatistics({ mine, theirs }: ComparedStatisticsProps) {
  const { beer, collection, comparison } = useTexts()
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
    <>
      <div className={styles.statistics}>
        <FacingTable username={theirs.username} sideClassName={styles.side}>
          <tbody>
            {row(comparison.formats, ({ formatCount }) => formatCount)}
            {row(comparison.level, ({ level }) => level)}
            {row(comparison.averageRating, ratingOf)}
            {row(comparison.favoriteColor, colorOf)}
          </tbody>
        </FacingTable>
      </div>
      <ButtonLink variant="secondary" to={memberCollectionPath(theirs.username)}>
        {comparison.seeCollection}
      </ButtonLink>
    </>
  )
}
