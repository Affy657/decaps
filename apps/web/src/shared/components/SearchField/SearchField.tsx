import { clsx } from 'clsx'
import { Search, X } from 'lucide-react'
import { useRef, type KeyboardEvent } from 'react'
import { focusOnMount } from '@/shared/focusOnMount'
import { IconButton } from '../IconButton/IconButton'
import styles from './SearchField.module.css'
import { SuggestedTexts } from './SuggestedTexts'
import { useOpenedHere } from './useOpenedHere'

type SearchFieldProps = {
  readonly label: string
  readonly value: string
  readonly focused?: boolean
  readonly names?: readonly string[] | undefined
  readonly onChange: (text: string) => void
  readonly close?: { readonly label: string; readonly onClose: () => void }
}

export function SearchField({
  label,
  value,
  focused = false,
  names,
  onChange,
  close,
}: SearchFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const suggestions = useOpenedHere(fieldRef)
  const areSuggested = names !== undefined && suggestions.isOpen && value.trim() !== ''

  const leaveOnKey = ({ key, currentTarget }: KeyboardEvent<HTMLInputElement>) => {
    if (key === 'Enter') {
      suggestions.close()
      currentTarget.blur()
    }
    if (key !== 'Escape') return
    if (areSuggested) suggestions.close()
    else close?.onClose()
  }
  const change = (text: string) => {
    suggestions.open()
    onChange(text)
  }
  const choose = (text: string) => {
    onChange(text)
    suggestions.close()
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
  return (
    <div ref={fieldRef} className={styles.field} onFocus={suggestions.open}>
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
        onChange={(event) => change(event.target.value)}
        onKeyDown={leaveOnKey}
      />
      {close !== undefined && (
        <div className={styles.close}>
          <IconButton icon={X} ariaLabel={close.label} onClick={close.onClose} />
        </div>
      )}
      {areSuggested && (
        <div className={styles.suggestions}>
          <SuggestedTexts names={names} typed={value} onChoose={choose} />
        </div>
      )}
    </div>
  )
}
