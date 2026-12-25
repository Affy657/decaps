import { clsx } from 'clsx'
import { Search, X } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { focusOnMount } from '@/shared/focusOnMount'
import { IconButton } from '../IconButton/IconButton'
import styles from './SearchField.module.css'

type SearchFieldProps = {
  readonly label: string
  readonly value: string
  readonly focused?: boolean
  readonly onChange: (text: string) => void
  readonly close?: { readonly label: string; readonly onClose: () => void }
}

export function SearchField({ label, value, focused = false, onChange, close }: SearchFieldProps) {
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close?.onClose()
  }
  return (
    <div className={styles.field}>
      <Search className={styles.icon} aria-hidden="true" />
      <input
        ref={focused ? focusOnMount : undefined}
        type="search"
        className={clsx(styles.input, close !== undefined && styles.closable)}
        aria-label={label}
        placeholder={label}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="search"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={closeOnEscape}
      />
      {close !== undefined && (
        <div className={styles.close}>
          <IconButton icon={X} ariaLabel={close.label} onClick={close.onClose} />
        </div>
      )}
    </div>
  )
}
