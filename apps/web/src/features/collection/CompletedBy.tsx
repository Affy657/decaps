import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CompletedBy.module.css'

export function CompletedBy({ members }: { readonly members: readonly string[] }) {
  const { beerPage } = useTexts()
  if (members.length === 0) return null
  return <p className={styles.helpers}>{beerPage.completedBy(members)}</p>
}
