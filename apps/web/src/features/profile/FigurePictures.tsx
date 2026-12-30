import { Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import styles from './FigurePictures.module.css'

export function CapPicture({ children = null }: { readonly children?: ReactNode }) {
  return (
    <span className={styles.cap}>
      <Cap>{children}</Cap>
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

export function StarPicture() {
  return <Star className={styles.star} />
}
