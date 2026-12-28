import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { comparisonPath } from '@/shared/paths'
import type { MemberStatistics } from './comparison'
import styles from './FacingFigures.module.css'
import { FacingTable } from './FacingTable'

type SharedBarProps = {
  readonly mine: number | null
  readonly theirs: number | null
}

function SharedBar({ mine, theirs }: SharedBarProps) {
  if (mine === null || theirs === null || mine + theirs === 0) {
    return <span className={styles.bar} />
  }
  return (
    <span className={styles.bar}>
      {mine > 0 && <span className={styles.mine} style={{ flexGrow: mine }} />}
      {theirs > 0 && <span className={styles.theirs} style={{ flexGrow: theirs }} />}
    </span>
  )
}

type FacingFiguresProps = {
  readonly mine: MemberStatistics | undefined
  readonly theirs: MemberStatistics
}

export function FacingFigures({ mine, theirs }: FacingFiguresProps) {
  const { beer, comparison } = useTexts()
  const row = (
    title: string,
    read: (member: MemberStatistics) => number | null,
    write: (figure: number) => string = comparison.figure,
  ) => {
    const wordsOf = (figure: number | null) =>
      figure === null ? <span className={styles.none}>{comparison.none}</span> : write(figure)
    const myFigure = mine === undefined ? null : read(mine)
    const theirFigure = read(theirs)
    return (
      <>
        <tbody>
          <tr>
            <td className={styles.figure}>{mine !== undefined && wordsOf(myFigure)}</td>
            <th className={styles.subject} scope="row">
              {title}
            </th>
            <td className={styles.figure}>{wordsOf(theirFigure)}</td>
          </tr>
        </tbody>
        <tbody aria-hidden="true">
          <tr>
            <td className={styles.shares} colSpan={3}>
              <SharedBar mine={myFigure} theirs={theirFigure} />
            </td>
          </tr>
        </tbody>
      </>
    )
  }
  return (
    <div className={styles.card} data-surface="light">
      <FacingTable username={theirs.username} sideClassName={styles.side}>
        {row(comparison.beers, ({ beerCount }) => beerCount)}
        {row(comparison.formats, ({ formatCount }) => formatCount)}
        {row(comparison.level, ({ level }) => level)}
        {row(comparison.averageRating, ({ averageRating }) => averageRating, beer.ratingNumber)}
      </FacingTable>
      <Link className={styles.tastes} to={comparisonPath(theirs.username)}>
        {comparison.tastes}
        <ChevronRight className={styles.chevron} aria-hidden="true" />
      </Link>
    </div>
  )
}
