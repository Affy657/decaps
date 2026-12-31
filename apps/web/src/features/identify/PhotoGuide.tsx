import { clsx } from 'clsx'
import {
  Barcode,
  Factory,
  Hand,
  Percent,
  Sun,
  Tag,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import type { LightProblem } from '@/shared/domain/photoProblem'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './PhotoGuide.module.css'

type Tip = { readonly text: string; readonly Icon: LucideIcon }

function Tips({ tips }: { readonly tips: readonly Tip[] }) {
  return (
    <ul className={styles.tips}>
      {tips.map(({ text, Icon }) => (
        <li key={text} className={styles.tip}>
          <Icon aria-hidden="true" />
          {text}
        </li>
      ))}
    </ul>
  )
}

export function PhotoGuide({ problem }: { readonly problem: LightProblem | null }) {
  const { identify } = useTexts()
  const { light, logo, fingers } = identify.photoTips
  return (
    <div className={styles.guide}>
      <output className={clsx(styles.advice, problem !== null && styles.warning)}>
        {problem === null ? (
          identify.photoText
        ) : (
          <>
            <TriangleAlert aria-hidden="true" />
            {identify.lightProblems[problem]}
          </>
        )}
      </output>
      <Tips
        tips={[
          { text: light, Icon: Sun },
          { text: logo, Icon: Tag },
          { text: fingers, Icon: Hand },
        ]}
      />
    </div>
  )
}

export function BackGuide() {
  const { identify } = useTexts()
  const { code, strength, brewery } = identify.backTips
  return (
    <div className={styles.guide}>
      <output className={styles.advice}>{identify.backText}</output>
      <Tips
        tips={[
          { text: code, Icon: Barcode },
          { text: strength, Icon: Percent },
          { text: brewery, Icon: Factory },
        ]}
      />
    </div>
  )
}
