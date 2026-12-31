import { Beer } from 'lucide-react'
import type { CatalogRepair } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import pages from './AdminPages.module.css'
import { entryPath } from './adminPaths'
import { AdminRow } from './AdminRow'
import { NextOnes } from './NextOnes'
import { shownCode } from './shownCode'
import { useAdminTexts } from './useAdminTexts'
import { useDayName } from './useDayName'

const describe = ({ kind, codes, before, beerName }: CatalogRepair, { assistant }: PageTexts) => {
  const shown = codes.map(shownCode)
  if (kind === 'beersMerged') return assistant.beersMerged(before, shown)
  if (kind === 'additionApproved') {
    return before === beerName
      ? assistant.additionApproved(shown.join())
      : assistant.additionRenamed(shown.join(), before)
  }
  if (kind === 'extraCorrected') {
    return before === beerName ? assistant.extraResized : assistant.extraRenamed(before)
  }
  return kind === 'codeMoved'
    ? assistant.codeMoved(shown.join(), before)
    : assistant.codeReplaced(shown.join(), shownCode(before))
}

type AssistantRepairsProps = {
  readonly repairs: readonly CatalogRepair[]
  readonly count: number
  readonly readAt: number
  readonly isReadingMore: boolean
  readonly onReadMore: () => void
}

export function AssistantRepairs({
  repairs,
  count,
  readAt,
  isReadingMore,
  onReadMore,
}: AssistantRepairsProps) {
  const pageTexts = usePageTexts()
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  const leftOut = count - repairs.length
  if (count === 0) return null
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{pageTexts.assistant.repaired}</h2>
      {leftOut > 0 && <p className={pages.text}>{admin.firstOnes(repairs.length, count)}</p>}
      <ul className={pages.list} aria-label={pageTexts.assistant.repaired}>
        {repairs.map((repair) => (
          <AdminRow
            key={repair.id}
            picture={
              <Cap>
                <Beer />
              </Cap>
            }
            title={repair.beerName}
            detail={describe(repair, pageTexts)}
            {...(repair.beerId !== null && { to: entryPath(repair.beerId) })}
          >
            <span>{dayName(repair.repairedAt)}</span>
          </AdminRow>
        ))}
      </ul>
      <NextOnes leftOut={leftOut} isReading={isReadingMore} onRead={onReadMore} />
    </section>
  )
}
