import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BrandCap.module.css'

export function BrandCap() {
  const texts = useTexts()
  return (
    <span className={styles.brand}>
      <Cap>{texts.common.appName}</Cap>
    </span>
  )
}
