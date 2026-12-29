import type { CatalogEntry } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { AdminRow } from './AdminRow'
import { beerDetail } from './beerDetail'
import { EntryFrame } from '@/features/beers/EntryFrame'
import { StatusTag } from './StatusTag'
import { useAdminTexts } from './useAdminTexts'

type EntryRowProps = {
  readonly entry: CatalogEntry
  readonly to: string
}

export function EntryRow({ entry, to }: EntryRowProps) {
  const texts = useTexts()
  const admin = useAdminTexts()
  return (
    <AdminRow
      picture={<EntryFrame beer={entry} />}
      title={entry.name}
      detail={beerDetail(entry, texts, admin.entryFacts(entry.memberCount, entry.codeCount))}
      to={to}
    >
      {entry.toCheck && <StatusTag tone="waiting">{admin.statuses.toCheck}</StatusTag>}
    </AdminRow>
  )
}
