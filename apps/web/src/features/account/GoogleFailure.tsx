import { CircleAlert } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './GoogleFailure.module.css'
import type { GoogleProblem } from './googleSignIn'

export function GoogleFailure({ problem }: { readonly problem: GoogleProblem }) {
  const { home } = useTexts()
  return (
    <p role="alert" className={styles.failure}>
      <CircleAlert className={styles.icon} aria-hidden="true" />
      <span>{home.problems[problem]}</span>
    </p>
  )
}
