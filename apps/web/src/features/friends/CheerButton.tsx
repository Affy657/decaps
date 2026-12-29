import { clsx } from 'clsx'
import { useId } from 'react'
import { ClinkingGlasses } from '@/features/beers/ClinkingGlasses'
import { shownName } from '@/features/beers/shownName'
import type { FriendBeer } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CheerButton.module.css'

type CheerButtonProps = {
  readonly beer: FriendBeer
  readonly onToggle: () => void
}

export function CheerButton({ beer, onToggle }: CheerButtonProps) {
  const id = useId()
  const texts = useTexts()
  const { activity } = texts
  const { username, beerName, cheers } = beer
  const names = activity.cheeredBy(cheers.yours, cheers.others)
  const toggle = () => {
    vibrate(cheers.yours ? 'tap' : 'success')
    onToggle()
  }
  return (
    <>
      <button
        type="button"
        className={clsx(styles.button, cheers.yours && styles.cheered)}
        aria-label={activity.cheer(username, shownName(beerName, texts))}
        aria-pressed={cheers.yours}
        aria-describedby={names === null ? undefined : id}
        onClick={toggle}
      >
        <ClinkingGlasses isClinking={cheers.yours} />
      </button>
      {names !== null && (
        <p id={id} className={styles.names}>
          {names}
        </p>
      )}
    </>
  )
}
