import { clsx } from 'clsx'
import { useId } from 'react'
import { ClinkingGlasses } from '@/features/beers/ClinkingGlasses'
import { shownName } from '@/features/beers/shownName'
import type { FriendBeer } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import textStyles from '@/styles/text.module.css'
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
  const count = cheers.others.length + Number(cheers.yours)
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
        {count > 0 && <span className={styles.count}>{count}</span>}
      </button>
      {names !== null && (
        <p id={id} className={textStyles.unseen}>
          {names}
        </p>
      )}
    </>
  )
}
