import { BeerPicture } from '@/features/beers/BeerPicture'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import styles from './FigurePictures.module.css'

const SHOWN_CANS = 3

export function CapPicture() {
  return (
    <span className={styles.cap}>
      <Cap>{null}</Cap>
    </span>
  )
}

export function FormatsPicture() {
  return (
    <span className={styles.formats}>
      <FormatIcon format="bottle33" />
      <FormatIcon format="can33" />
    </span>
  )
}

export function CansPicture({ cans }: { readonly cans: readonly CollectedBeer[] }) {
  if (cans.length === 0) {
    return (
      <span className={styles.formats}>
        <FormatIcon format="slimCan25" />
      </span>
    )
  }
  return (
    <span className={styles.cans}>
      {cans.slice(0, SHOWN_CANS).map((can) => (
        <span key={can.id} className={styles.can}>
          <BeerPicture beer={can} format={can.formats[0].format} />
        </span>
      ))}
    </span>
  )
}
