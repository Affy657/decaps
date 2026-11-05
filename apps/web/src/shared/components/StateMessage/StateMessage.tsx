import type { ReactNode } from 'react'
import styles from './StateMessage.module.css'

type StateMessageProps = {
  title: string
  description?: string
  tone?: 'neutral' | 'error'
  action?: ReactNode
}

export function StateMessage({ title, description, tone = 'neutral', action }: StateMessageProps) {
  return (
    <section className={styles.message} role={tone === 'error' ? 'alert' : undefined}>
      <h2 className={styles.title}>{title}</h2>
      {description !== undefined && <p className={styles.description}>{description}</p>}
      {action}
    </section>
  )
}
