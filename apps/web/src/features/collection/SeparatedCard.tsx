import type { ReactNode } from 'react'
import { Card } from '@/shared/components/Card/Card'
import styles from './SeparatedCard.module.css'

export function SeparatedCard({ children }: { readonly children: ReactNode }) {
  return <Card className={styles.card}>{children}</Card>
}
