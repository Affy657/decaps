import { clsx } from 'clsx'
import { Hand, Sun, Tag, TriangleAlert } from 'lucide-react'
import type { LightProblem } from '@/shared/domain/photoProblem'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './PhotoGuide.module.css'

const TIPS = [
  { name: 'light', Icon: Sun },
  { name: 'logo', Icon: Tag },
  { name: 'fingers', Icon: Hand },
] as const

export function PhotoGuide({ problem }: { readonly problem: LightProblem | null }) {
  const { identify } = useTexts()
  return (
    <div className={styles.guide}>
      <p role="status" className={clsx(styles.advice, problem !== null && styles.warning)}>
        {problem === null ? (
          identify.photoText
        ) : (
          <>
            <TriangleAlert className={styles.icon} aria-hidden="true" />
            {identify.lightProblems[problem]}
          </>
        )}
      </p>
      <ul className={styles.tips}>
        {TIPS.map(({ name, Icon }) => (
          <li key={name} className={styles.tip}>
            <Icon className={styles.icon} aria-hidden="true" />
            {identify.photoTips[name]}
          </li>
        ))}
      </ul>
    </div>
  )
}
