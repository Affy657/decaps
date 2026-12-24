import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { Rays } from '@/shared/components/Rays/Rays'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { focusOnMount } from '@/shared/focusOnMount'
import styles from './OutcomeScreen.module.css'

type OutcomeScreenProps = {
  readonly title: string
  readonly stage: ReactNode
  readonly foamy?: boolean
  readonly uncapping?: boolean
  readonly children: ReactNode
}

export function OutcomeScreen({
  title,
  stage,
  foamy = false,
  uncapping = false,
  children,
}: OutcomeScreenProps) {
  return (
    <article className={clsx(styles.screen, !uncapping && styles.direct)}>
      <Rays moving />
      <div className={styles.stage}>
        {foamy && <FoamCollar />}
        <div className={styles.title}>
          <StickerTitle size="lg" ref={focusOnMount}>
            {title}
          </StickerTitle>
        </div>
        {stage}
      </div>
      <div className={styles.details}>{children}</div>
    </article>
  )
}
