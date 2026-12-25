import { useTexts } from '@/shared/i18n/useTexts'
import styles from './RankedName.module.css'
import type { RankedPile } from './ranking'

export function RankedName({ pile }: { readonly pile: RankedPile }) {
  const { friends } = useTexts()
  const { username, isYou } = pile
  return <span className={isYou ? styles.you : styles.name}>{isYou ? friends.you : username}</span>
}
