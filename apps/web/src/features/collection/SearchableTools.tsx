import { Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './SearchableTools.module.css'

type SearchableToolsProps = {
  readonly label: string
  readonly search: string | null
  readonly onSearch: (text: string | null) => void
  readonly buttons: ReactNode
  readonly children: ReactNode
}

export function SearchableTools(props: SearchableToolsProps) {
  const { label, search, onSearch, buttons, children } = props
  const { collection } = useTexts()
  const [focused, setFocused] = useState<'field' | 'button' | null>(null)

  if (search === null && focused === 'field') setFocused(null)

  return (
    <div className={styles.row}>
      <div className={styles.buttons}>
        {search === null && (
          <IconButton
            ref={focused === 'button' ? focusOnMount : undefined}
            icon={Search}
            ariaLabel={label}
            variant="raised"
            onClick={() => {
              setFocused('field')
              onSearch('')
            }}
          />
        )}
        {buttons}
      </div>
      {search === null ? (
        children
      ) : (
        <div className={styles.search}>
          <SearchField
            focused={focused === 'field'}
            label={label}
            value={search}
            onChange={onSearch}
            close={{
              label: collection.closeSearch,
              onClose: () => {
                setFocused('button')
                onSearch(null)
              },
            }}
          />
        </div>
      )}
    </div>
  )
}
