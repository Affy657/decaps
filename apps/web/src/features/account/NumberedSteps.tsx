import { Cap } from '@/shared/components/Cap/Cap'
import styles from './NumberedSteps.module.css'

export function NumberedSteps({ steps }: { readonly steps: readonly string[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step, index) => (
        <li key={step} className={styles.step}>
          <Cap>{index + 1}</Cap>
          <span className={styles.action}>{step}</span>
        </li>
      ))}
    </ol>
  )
}
