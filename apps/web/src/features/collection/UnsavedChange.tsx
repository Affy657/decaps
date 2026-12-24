import { clsx } from 'clsx'
import { WifiOff } from 'lucide-react'
import { volumeOf } from '@/shared/domain/format'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Change } from './collectionChanges'
import styles from './Notice.module.css'
import { useUnsavedChange } from './useUnsavedChange'

function sentenceOf(change: Change, { beerPage, removal, beer }: Texts): string {
  if (change.part === 'rating') return beerPage.unsavedRating
  if (change.part === 'liked') return beerPage.unsavedLike
  if (!change.value) return removal.notGivenBack
  if (change.format === null) return removal.beerNotRemoved(change.beer.name)
  return removal.formatNotRemoved(beer.volume(volumeOf(change.format)))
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
        onClick={isSaving ? undefined : saveAgain}
      >
        {texts.common.retry}
      </button>
    </div>
  )
}
