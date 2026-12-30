import { SearchField } from '@/shared/components/SearchField/SearchField'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ToolSearch.module.css'
import type { SearchToggle } from './useSearchToggle'

type ToolSearchProps = {
  readonly label: string
  readonly names: readonly string[]
  readonly search: SearchToggle
}

export function ToolSearch({ label, names, search }: ToolSearchProps) {
  const { collection } = useTexts()
  if (search.text === null) return null
  return (
    <div className={styles.search}>
      <SearchField
        focused={search.isFieldFocused}
        label={label}
        value={search.text}
        names={names}
        onChange={search.change}
        close={{ label: collection.closeSearch, onClose: search.close }}
      />
    </div>
  )
}
