import { printedCode, type Gtin } from '@/shared/domain/gtin'
import styles from './BarcodeCard.module.css'

const BARS =
  'M0 0h1v62h-1zM2 0h1v62h-1zM6 0h2v62h-2zM9 0h1v62h-1zM13 0h2v62h-2zM16 0h1v62h-1zM18 0h1v62h-1zM21 0h3v62h-3zM25 0h1v62h-1zM28 0h3v62h-3zM34 0h2v62h-2zM37 0h1v62h-1zM39 0h1v62h-1zM42 0h3v62h-3zM46 0h1v62h-1zM48 0h1v62h-1zM50 0h3v62h-3zM55 0h1v62h-1zM57 0h3v62h-3zM62 0h1v62h-1zM64 0h3v62h-3zM69 0h1v62h-1zM71 0h3v62h-3zM76 0h1v62h-1zM78 0h2v62h-2zM82 0h2v62h-2zM85 0h1v62h-1zM88 0h3v62h-3zM92 0h1v62h-1zM94 0h1v62h-1z'

type BarcodeCardProps = {
  readonly gtin?: Gtin
}

export function BarcodeCard({ gtin }: BarcodeCardProps) {
  return (
    <span className={styles.card}>
      <svg
        className={styles.bars}
        viewBox="0 0 95 62"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={BARS} />
      </svg>
      {gtin !== undefined && printedCode(gtin)}
    </span>
  )
}
