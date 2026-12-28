import type { ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import type { MemberStatistics } from './comparison'
import styles from './FacingFigures.module.css'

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
  readonly children: ReactNode
}

export function FacingFigures({ mine, theirs, children }: FacingFiguresProps) {
  const { beer, comparison, friends } = useTexts()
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
        {row(comparison.beers, ({ beerCount }) => beerCount)}
        {row(comparison.formats, ({ formatCount }) => formatCount)}
        {row(comparison.level, ({ level }) => level)}
        {row(comparison.averageRating, ({ averageRating }) => averageRating, beer.ratingNumber)}
      </table>
      {children}
    </div>
  )
}
