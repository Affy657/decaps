import { problemText } from '@/shared/api/problem'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Problem.module.css'
import { UnreadablePhoto } from './squarePhoto'

export function Problem({ error }: { readonly error: Error | null }) {
  const texts = useTexts()
  if (error === null) return null
  return (
    <p role="alert" className={styles.problem}>
      {error instanceof UnreadablePhoto ? texts.errors.invalidPhoto : problemText(error, texts)}
    </p>
  )
}
