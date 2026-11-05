import { Spinner } from '@/shared/components/Spinner/Spinner'
import { fr } from '@/shared/i18n/fr'
import styles from './LoadingPage.module.css'

export function LoadingPage() {
  return (
    <main className={styles.page}>
      <Spinner ariaLabel={fr.common.loading} />
    </main>
  )
}
