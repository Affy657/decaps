import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LoadingPage.module.css'

export function LoadingPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <Spinner ariaLabel={texts.common.loading} />
    </main>
  )
}
