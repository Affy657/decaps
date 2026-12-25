import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { arriveAtTop } from '@/shared/arriveAtTop'
import styles from './OutcomeScreen.module.css'

type OutcomeScreenProps = {
  readonly title: string
  readonly stage: ReactNode
  readonly foamy?: boolean
  readonly uncapping?: boolean
  readonly short?: boolean
  readonly children: ReactNode
}

export function OutcomeScreen({
  title,
  stage,
  foamy = false,
  uncapping = false,
  short = false,
  children,
}: OutcomeScreenProps) {
  return (
    <article className={clsx(styles.screen, !uncapping && styles.direct, short && styles.short)}>
      <Rays moving />
      <div className={styles.stage}>
        {foamy && <FoamCollar />}
        <div className={styles.title}>
          <StickerTitle size="lg" ref={arriveAtTop}>
            {title}
          </StickerTitle>
        </div>
        {stage}
      </div>
      <div className={styles.details}>{children}</div>
    </article>
  )
}
