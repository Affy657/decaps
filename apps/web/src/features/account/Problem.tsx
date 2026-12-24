import { problemText } from '@/shared/api/problem'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Problem.module.css'

export function Problem({ error }: { readonly error: Error | null }) {
  const texts = useTexts()
  if (error === null) return null
  return (
    <p role="alert" className={styles.problem}>
      {problemText(error, texts)}
    </p>
  )
}
