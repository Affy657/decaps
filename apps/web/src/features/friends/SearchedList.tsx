import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { ResultCount } from '@/shared/ResultCount'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { isLongCount, searchList } from '@/shared/searchList'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import styles from './SearchedList.module.css'

export function GhostSearch({ count }: { readonly count: number }) {
  if (!isLongCount(count)) return null
  return (
    <div className={clsx(styles.search, styles.ghost)}>
      <GhostButton shape="chip" />
    </div>
  )
}

type SearchedListProps<Item> = {
  readonly items: readonly Item[]
  readonly nameOf: (item: Item) => string
  readonly label: string
  readonly nothing: string
  readonly isSuggesting?: boolean
  readonly children: (found: readonly Item[]) => ReactNode
}

export function SearchedList<Item>(props: SearchedListProps<Item>) {
  const { items, nameOf, label, nothing, isSuggesting = false, children } = props
  const [search, setSearch] = useAddressedSearch()
  const { isLong, found } = searchList(items, nameOf, search)
  return (
    <>
      {isLong && (
        <div className={styles.search}>
          <SearchField
            label={label}
            value={search}
            names={isSuggesting ? items.map(nameOf) : undefined}
            onChange={setSearch}
          />
          <ResultCount count={search === '' ? null : found.length} nothing={nothing} />
          {found.length === 0 && <p className={styles.nothing}>{nothing}</p>}
        </div>
      )}
      {found.length > 0 && children(found)}
    </>
  )
}
