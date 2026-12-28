import type { ReactNode } from 'react'
import { Card } from '@/shared/components/Card/Card'
import styles from './ResultCard.module.css'

type ResultCardProps = {
  readonly result: { readonly label: string; readonly value: string } | null
  readonly detail: string | null
  readonly children?: ReactNode
}

export function ResultCard({ result, detail, children }: ResultCardProps) {
  return (
    <div className={styles.place}>
      <Card className={styles.card}>
        <output className={styles.result}>
          {result !== null && (
            <>
              <span className={styles.label}>{result.label}</span>
              <strong key={result.value} className={styles.value}>
                {result.value}
              </strong>
            </>
          )}
          {detail !== null && <span className={styles.detail}>{detail}</span>}
        </output>
        {children}
      </Card>
    </div>
  )
}
