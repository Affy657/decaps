import type { SentWord } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './WordBubble.module.css'

export function WordBubble({ word }: { readonly word: SentWord }) {
  const { sending } = useTexts()
  return <span className={styles.bubble}>{sending.words[word]}</span>
}
