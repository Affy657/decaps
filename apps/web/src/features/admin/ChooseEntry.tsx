import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { useSettled } from '@/features/friends/useSettled'
import type { CatalogEntry } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import styles from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { EntryFrame } from './EntryFrame'
import { StatusTag } from './StatusTag'
import { isSearchable, useCatalogSearch } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const SEARCH_KEY = 'search'

type EntriesProps = {
  readonly entries: readonly CatalogEntry[]
  readonly pathOf: (entry: CatalogEntry) => string
}

export function NoEntry() {
  const admin = useAdminTexts()
  return (
    <EmptyPanel
      announced
      picture={
        <Cap>
          <span className={styles.question} aria-hidden="true">
            ?
          </span>
        </Cap>
      }
      title={admin.noBeerTitle}
      text={admin.noBeerText}
    />
  )
}

function Entries({ entries, pathOf }: EntriesProps) {
  const admin = useAdminTexts()
  if (entries.length === 0) return <NoEntry />
  return (
    <div className={styles.section}>
      <ul className={styles.list}>
        {entries.map((entry) => (
          <AdminRow
            key={entry.id}
            picture={<EntryFrame beer={entry} />}
            title={entry.name}
            detail={admin.entryFacts(entry.memberCount, entry.codeCount)}
            to={pathOf(entry)}
          >
            {entry.toCheck && <StatusTag tone="waiting">{admin.statuses.toCheck}</StatusTag>}
          </AdminRow>
        ))}
      </ul>
    </div>
  )
}

type ChooseEntryProps = {
  readonly except: string | null
  readonly startWith?: string
  readonly pathOf: (entry: CatalogEntry) => string
}

export function ChooseEntry({ except, startWith = '', pathOf }: ChooseEntryProps) {
  const admin = useAdminTexts()
  const [address, setAddress] = useSearchParams()
  const [text, setText] = useState(address.get(SEARCH_KEY) ?? startWith)
  const name = text.trim()
  const search = useCatalogSearch(useSettled(name))
  const searchFor = (typed: string) => {
    setText(typed)
    setAddress(
      (current) => {
        const changed = new URLSearchParams(current)
        if (typed === '') changed.delete(SEARCH_KEY)
        else changed.set(SEARCH_KEY, typed)
        return changed
      },
      { replace: true },
    )
  }
  return (
    <>
      <div className={styles.search}>
        <SearchField focused label={admin.searchBeer} value={text} onChange={searchFor} />
      </div>
      {isSearchable(name) ? (
        <Loaded query={search} loading={<LoadingMembers />}>
          {(entries) => (
            <Entries entries={entries.filter(({ id }) => id !== except)} pathOf={pathOf} />
          )}
        </Loaded>
      ) : (
        name !== '' && <p className={styles.hint}>{admin.tooShort}</p>
      )}
    </>
  )
}
