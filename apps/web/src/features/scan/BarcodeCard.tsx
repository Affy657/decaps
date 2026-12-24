import { printedCode, type Gtin } from '@/shared/domain/gtin'
import styles from './BarcodeCard.module.css'
import { Bars } from './Bars'

type BarcodeCardProps = {
  readonly gtin?: Gtin
}

export function BarcodeCard({ gtin }: BarcodeCardProps) {
  return (
    <span className={styles.card}>
      <Bars />
      {gtin !== undefined && printedCode(gtin)}
    </span>
  )
}
