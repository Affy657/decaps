import type { ReactNode } from 'react'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ToolRow.module.css'
import type { SearchToggle } from './useSearchToggle'

type ToolRowProps = {
  readonly label: string
  readonly search: SearchToggle
  readonly buttons: ReactNode
  readonly children: ReactNode
}

export function ToolRow({ label, search, buttons, children }: ToolRowProps) {
  const { collection } = useTexts()
  return (
    <div className={styles.row}>
      <div className={styles.buttons}>{buttons}</div>
      {search.text === null ? (
        children
      ) : (
        <div className={styles.search}>
          <SearchField
            focused={search.isFieldFocused}
            label={label}
            value={search.text}
            onChange={search.change}
            close={{ label: collection.closeSearch, onClose: search.close }}
          />
        </div>
      )}
    </div>
  )
}
