import { clsx } from 'clsx'
import layoutStyles from '@/styles/layout.module.css'
import type { ReactNode, Ref } from 'react'
import { FoamEdge } from '../Foam/FoamEdge'
import { Rays } from '../Rays/Rays'
import styles from './MessageScreen.module.css'

type MessageScreenProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly description?: string | undefined
  readonly tone?: 'neutral' | 'error'
  readonly picture?: ReactNode
  readonly children?: ReactNode
}

export function MessageScreen({
  title,
  titleRef,
  description,
  tone = 'neutral',
  picture,
  children,
}: MessageScreenProps) {
  return (
    <section className={styles.screen}>
      <Rays />
      <div className={styles.picture}>{picture}</div>
      <div
        className={clsx(
          layoutStyles.foamToBottom,
          styles.foam,
          description === undefined && styles.short,
        )}
        data-surface="light"
      >
        <FoamEdge />
        <div className={styles.panel}>
          <div role={tone === 'error' ? 'alert' : undefined}>
            <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
              {title}
            </h1>
            {description !== undefined && <p className={styles.description}>{description}</p>}
          </div>
          {children !== undefined && <div className={styles.actions}>{children}</div>}
        </div>
      </div>
    </section>
  )
}
