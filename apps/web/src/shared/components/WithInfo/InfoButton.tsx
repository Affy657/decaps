import { Info } from 'lucide-react'
import { useState } from 'react'
import { useTexts } from '../../i18n/useTexts'
import type { Explanation } from './explanation'
import styles from './InfoButton.module.css'
import { InfoSheet } from './InfoSheet'

export function InfoButton({ title, text }: Explanation) {
  const { common } = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={common.about(title)}
        onClick={() => setIsOpen(true)}
      >
        <Info className={styles.icon} aria-hidden="true" />
      </button>
      <InfoSheet open={isOpen} title={title} onClose={() => setIsOpen(false)}>
        <p>{text}</p>
      </InfoSheet>
    </>
  )
}
