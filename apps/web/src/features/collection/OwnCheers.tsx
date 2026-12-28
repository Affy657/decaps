import { ClinkingGlasses } from '@/features/beers/ClinkingGlasses'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './OwnCheers.module.css'

export function OwnCheers({ members }: { readonly members: readonly string[] }) {
  const { beerPage } = useTexts()
  if (members.length === 0) return null
  return (
    <div className={styles.cheers}>
      <ClinkingGlasses isClinking />
      <p className={styles.names}>{beerPage.cheeredBy(members)}</p>
    </div>
  )
}
