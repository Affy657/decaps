import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { CloseScan } from './CloseScan'
import styles from './OutcomeScreen.module.css'
import { useStageResize } from './useStageResize'

type OutcomeScreenProps = {
  readonly step?: string
  readonly sheet?: string
  readonly title: string
  readonly stage: ReactNode
  readonly foamy?: boolean
  readonly uncapping?: boolean
  readonly opensUncapping?: boolean
  readonly short?: boolean
  readonly menu?: ReactNode
  readonly words: ReactNode
  readonly children: ReactNode
}

export function OutcomeScreen({
  step = 'only',
  sheet = step,
  title,
  stage,
  foamy,
  uncapping = false,
  opensUncapping,
  short,
  menu,
  words,
  children,
}: OutcomeScreenProps) {
  const stageRef = useStageResize(step, uncapping)
  return (
    <article
      className={clsx(
        styles.screen,
        !opensUncapping && styles.direct,
        !uncapping && styles.prompt,
        short && styles.short,
      )}
    >
      <Rays moving />
      <div ref={stageRef} className={styles.stage}>
        {foamy && <FoamCollar />}
        <div key={step} className={styles.title}>
          <StickerTitle size="md" ref={arriveAtTop}>
            {title}
          </StickerTitle>
        </div>
        {stage}
      </div>
      <div className={styles.details}>
        <div className={styles.words}>
          <div className={styles.beer}>{words}</div>
          {menu}
        </div>
        <div key={sheet} className={styles.changing}>
          {children}
        </div>
      </div>
      <div className={styles.corner}>
        <CloseScan />
      </div>
    </article>
  )
}
