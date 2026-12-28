import type { ReactNode } from 'react'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { useListSearch } from '@/shared/useListSearch'
import styles from './SearchedList.module.css'

type SearchedListProps<Item> = {
  readonly items: readonly Item[]
  readonly nameOf: (item: Item) => string
  readonly label: string
  readonly nothing: string
  readonly children: (found: readonly Item[]) => ReactNode
}

export function SearchedList<Item>(props: SearchedListProps<Item>) {
  const { items, nameOf, label, nothing, children } = props
  const { isLong, search, setSearch, found } = useListSearch(items, nameOf)
  return (
    <>
      {isLong && (
        <div className={styles.search}>
          <SearchField label={label} value={search} onChange={setSearch} />
          <output className={styles.nothing}>{found.length === 0 && nothing}</output>
        </div>
      )}
      {found.length > 0 && children(found)}
    </>
  )
}
