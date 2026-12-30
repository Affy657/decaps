import type { AnimationEvent } from 'react'
import { CapBurst } from '@/shared/components/CapBurst/CapBurst'
import { useMoments, type Moments } from '@/shared/feedback/useMoments'
import { useTexts } from '@/shared/i18n/useTexts'
import { wantsLessMotion } from '@/shared/lessMotion'
import { useOnceSeen } from '@/shared/useOnceSeen'
import styles from './AlbumFull.module.css'

const ALBUM_FULL: Moments = {
  steps: [{ at: 0, sound: 'pschitt', vibration: 'success' }],
  still: { sound: 'pschitt', vibration: 'success' },
}

function showOnTheScreen({ target, currentTarget }: AnimationEvent) {
  if (target === currentTarget && !wantsLessMotion())
    currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

export function AlbumFull() {
  const { series } = useTexts()
  const { isSeen, watch } = useOnceSeen()
  const celebrate = useMoments(ALBUM_FULL)
  return (
    <strong ref={watch} className={styles.words} onAnimationStart={showOnTheScreen}>
      {series.full}
      {isSeen && <CapBurst onAnimationStart={celebrate} />}
    </strong>
  )
}
