import { Beer } from 'lucide-react'
import type { CatalogRepair } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import pages from './AdminPages.module.css'
import { entryPath } from './adminPaths'
import { AdminRow } from './AdminRow'
import { shownCode } from './shownCode'
import { useAdminTexts } from './useAdminTexts'
import { useDayName } from './useDayName'

const describe = ({ kind, code, before }: CatalogRepair, { assistant }: PageTexts) => {
  const shown = shownCode(code ?? '')
  if (kind === 'codeReplaced') return assistant.codeReplaced(shown, shownCode(before))
  return kind === 'codeMoved' ? assistant.codeMoved(shown, before) : assistant.beersMerged(before)
}

type AssistantRepairsProps = {
  readonly repairs: readonly CatalogRepair[]
  readonly count: number
  readonly readAt: number
}

export function AssistantRepairs({ repairs, count, readAt }: AssistantRepairsProps) {
  const pageTexts = usePageTexts()
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  if (count === 0) return null
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{pageTexts.assistant.repaired}</h2>
      {count > repairs.length && (
        <p className={pages.text}>{admin.firstOnes(repairs.length, count)}</p>
      )}
      <ul className={pages.list} aria-label={pageTexts.assistant.repaired}>
        {repairs.map((repair) => (
          <AdminRow
            key={repair.id}
            picture={
              <Cap>
                <Beer className={pages.icon} />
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
    </section>
  )
}
