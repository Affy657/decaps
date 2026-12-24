import { Search } from 'lucide-react'
import { focusOnMount } from '@/shared/focusOnMount'
import styles from './SearchField.module.css'

type SearchFieldProps = {
  readonly label: string
  readonly value: string
  readonly onChange: (text: string) => void
}

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <div className={styles.field}>
      <Search className={styles.icon} aria-hidden="true" />
      <input
        ref={focusOnMount}
        type="search"
        className={styles.input}
        aria-label={label}
        placeholder={label}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="search"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
