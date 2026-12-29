import { clsx } from 'clsx'
import { WifiOff } from 'lucide-react'
import { findNetwork } from '@/shared/api/findNetwork'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Change } from './collectionChanges'
import { formatInSentence } from './formatName'
import styles from './Notice.module.css'
import { useUnsavedChange } from './useUnsavedChange'

function sentenceOf(change: Change, texts: Texts): string {
  const { beerPage, removal } = texts
  if (change.part === 'rating') return beerPage.unsavedRating
  if (change.part === 'liked') return beerPage.unsavedLike
  if (change.part === 'taste') return beerPage.unsavedTaste
  if (!change.value) return removal.notGivenBack
  if (change.format === null) return removal.beerNotRemoved(change.beer.name)
  return removal.formatNotRemoved(formatInSentence(change.format, texts))
}

export function UnsavedChange() {
  const texts = useTexts()
  const unsaved = useUnsavedChange()
  if (unsaved === null) return null
  const { change, isSaving, saveAgain } = unsaved
  return (
    <div role="alert" className={clsx(styles.notice, styles.alert)}>
      <WifiOff className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>{sentenceOf(change, texts)}</p>
      <button
        type="button"
        className={styles.action}
        aria-busy={isSaving}
        onClick={isSaving ? () => void findNetwork() : saveAgain}
      >
        {texts.common.retry}
      </button>
    </div>
  )
}
